import sql from 'mssql';
import { createRequest } from '@/domain/requests/createRequest';
import type { RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';
import { initializeDatabase } from '../db/initialize';
import { formatRequestID, getFinancialYear, getLastSubmittedNumber } from './generateID';

type RequestRow = { RequestId: string; FormDataJson: string; Reopened: boolean; CreatedAt: Date; UpdatedAt: Date };

export class RequestIdConflictError extends Error {
  constructor(public readonly nextRequestId: string) {
    super('Another request has already used this ID. The Request ID has been refreshed; submit again.');
    this.name = 'RequestIdConflictError';
  }
}

function mapRow(row: RequestRow): Request {
  const form = JSON.parse(row.FormDataJson) as RequestFormData;
  const request = createRequest(form, row.RequestId);
  const ageHours = Math.max(0, Math.floor((Date.now() - new Date(row.CreatedAt).getTime()) / 3_600_000));
  return {
    ...request,
    ageHours,
    createdLabel: ageHours < 1 ? 'Just now' : ageHours < 24 ? `${ageHours} hours ago` : `${Math.floor(ageHours / 24)} days ago`,
    reopened: row.Reopened,
    createdAt: new Date(row.CreatedAt).toISOString(),
    updatedAt: new Date(row.UpdatedAt).toISOString(),
  };
}

export async function listRequests(): Promise<Request[]> {
  const pool = await initializeDatabase();
  const result = await pool.request().query<RequestRow>(
    'SELECT RequestId, FormDataJson, Reopened, CreatedAt, UpdatedAt FROM dbo.Requests ORDER BY CreatedAt DESC',
  );
  return result.recordset.map(mapRow);
}

export async function createRequestRecord(form: RequestFormData, id: string): Promise<Request> {
  if (!id?.trim()) throw new Error('A request ID is required.');
  const requestType = form.nature === 'Enquiry' ? 'enquiry' : 'complaint';
  const typeCode = requestType === 'complaint' ? '1' : '2';
  const fiscalYear = getFinancialYear();
  const pool = await initializeDatabase();
  const transaction = new sql.Transaction(pool);
  await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);

  try {
    // The sequence row lock serializes claims, including when the row does not exist yet.
    const sequence = await transaction.request()
      .input('fiscalYear', sql.Char(7), fiscalYear)
      .input('typeCode', sql.Char(1), typeCode)
      .query<{ LastNumber: number }>(
        'SELECT LastNumber FROM dbo.RequestIdSequences WITH (UPDLOCK, HOLDLOCK) WHERE FinancialYear = @fiscalYear AND RequestType = @typeCode',
      );
    const latestSubmitted = await getLastSubmittedNumber(transaction.request(), fiscalYear, typeCode);
    const firstNumber = Number(`${typeCode}0001`);
    const nextNumber = latestSubmitted === undefined ? firstNumber : latestSubmitted + 1;
    const expectedId = formatRequestID(fiscalYear, nextNumber);
    if (id !== expectedId) throw new RequestIdConflictError(expectedId);

    await transaction.request()
      .input('id', sql.NVarChar(80), id)
      .input('form', sql.NVarChar(sql.MAX), JSON.stringify({ ...form, requestId: id }))
      .query('INSERT INTO dbo.Requests (RequestId, FormDataJson) VALUES (@id, @form)');

    const updateSequence = transaction.request()
      .input('fiscalYear', sql.Char(7), fiscalYear)
      .input('typeCode', sql.Char(1), typeCode)
      .input('lastNumber', sql.Int, nextNumber);
    if (sequence.recordset.length) {
      await updateSequence.query(
        'UPDATE dbo.RequestIdSequences SET LastNumber = @lastNumber WHERE FinancialYear = @fiscalYear AND RequestType = @typeCode',
      );
    } else {
      await updateSequence.query(
        'INSERT INTO dbo.RequestIdSequences (FinancialYear, RequestType, LastNumber) VALUES (@fiscalYear, @typeCode, @lastNumber)',
      );
    }

    const createdAt = new Date().toISOString();
    const savedRequest = { ...createRequest({ ...form, requestId: id }, id), ageHours: 0, createdLabel: 'Just now', createdAt, updatedAt: createdAt };
    await transaction.commit();
    return savedRequest;
  } catch (error) {
    try { await transaction.rollback(); } catch { /* The transaction may already have rolled back. */ }
    throw error;
  }
}

export async function updateRequestRecord(id: string, form: RequestFormData): Promise<Request | null> {
  const pool = await initializeDatabase();
  const existing = await pool.request().input('id', sql.NVarChar(80), id)
    .query<RequestRow>('SELECT RequestId, FormDataJson, Reopened, CreatedAt, UpdatedAt FROM dbo.Requests WHERE RequestId = @id');
  const current = existing.recordset[0];
  if (!current) return null;

  const previous = mapRow(current);
  const next = createRequest(form, id);
  const statusChanged = previous.status !== next.status;
  const reopened = Boolean(current.Reopened || (previous.status === 'Closed' && next.status === 'Open'));
  const result = await pool.request()
    .input('id', sql.NVarChar(80), id)
    .input('form', sql.NVarChar(sql.MAX), JSON.stringify({ ...form, requestId: id }))
    .input('reopened', reopened)
    .input('statusChanged', statusChanged)
    .query<{ UpdatedAt: Date }>('UPDATE dbo.Requests SET FormDataJson = @form, Reopened = @reopened, UpdatedAt = CASE WHEN @statusChanged = 1 THEN SYSUTCDATETIME() ELSE UpdatedAt END WHERE RequestId = @id; SELECT UpdatedAt FROM dbo.Requests WHERE RequestId = @id');

  const updatedAt = result.recordset[0]?.UpdatedAt ?? current.UpdatedAt;
  return { ...next, ageHours: previous.ageHours, createdLabel: previous.createdLabel, reopened, createdAt: previous.createdAt, updatedAt: new Date(updatedAt).toISOString() };
}
