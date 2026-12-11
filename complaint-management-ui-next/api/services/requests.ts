import sql from 'mssql';
import { createRequest } from '@/domain/requests/createRequest';
import type { RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';
import { initializeDatabase } from '../db/initialize';

type RequestRow = { RequestId: string; FormDataJson: string; Reopened: boolean; CreatedAt: Date };

function mapRow(row: RequestRow): Request {
  const form = JSON.parse(row.FormDataJson) as RequestFormData;
  const request = createRequest(form, row.RequestId);
  const ageHours = Math.max(0, Math.floor((Date.now() - new Date(row.CreatedAt).getTime()) / 3_600_000));
  return {
    ...request,
    ageHours,
    createdLabel: ageHours < 1 ? 'Just now' : ageHours < 24 ? `${ageHours} hours ago` : `${Math.floor(ageHours / 24)} days ago`,
    reopened: row.Reopened,
  };
}

export async function listRequests(): Promise<Request[]> {
  const pool = await initializeDatabase();
  const result = await pool.request().query<RequestRow>(
    'SELECT RequestId, FormDataJson, Reopened, CreatedAt FROM dbo.Requests ORDER BY CreatedAt DESC',
  );
  return result.recordset.map(mapRow);
}

export async function createRequestRecord(form: RequestFormData, id: string): Promise<Request> {
  if (!id?.trim()) throw new Error('A request ID is required.');
  const pool = await initializeDatabase();
  await pool.request()
    .input('id', sql.NVarChar(80), id)
    .input('form', sql.NVarChar(sql.MAX), JSON.stringify({ ...form, requestId: id }))
    .query('INSERT INTO dbo.Requests (RequestId, FormDataJson) VALUES (@id, @form)');
  const result = await pool.request().input('id', id)
    .query<RequestRow>('SELECT RequestId, FormDataJson, Reopened, CreatedAt FROM dbo.Requests WHERE RequestId = @id');
  return mapRow(result.recordset[0]);
}

export async function updateRequestRecord(id: string, form: RequestFormData): Promise<Request | null> {
  const pool = await initializeDatabase();
  const existing = await pool.request().input('id', sql.NVarChar(80), id)
    .query<RequestRow>('SELECT RequestId, FormDataJson, Reopened, CreatedAt FROM dbo.Requests WHERE RequestId = @id');
  const current = existing.recordset[0];
  if (!current) return null;

  const previous = mapRow(current);
  const next = createRequest(form, id);
  const reopened = Boolean(current.Reopened || (previous.status === 'Closed' && next.status === 'Open'));
  await pool.request()
    .input('id', sql.NVarChar(80), id)
    .input('form', sql.NVarChar(sql.MAX), JSON.stringify({ ...form, requestId: id }))
    .input('reopened', reopened)
    .query('UPDATE dbo.Requests SET FormDataJson = @form, Reopened = @reopened, UpdatedAt = SYSUTCDATETIME() WHERE RequestId = @id');

  return { ...next, ageHours: previous.ageHours, createdLabel: previous.createdLabel, reopened };
}
