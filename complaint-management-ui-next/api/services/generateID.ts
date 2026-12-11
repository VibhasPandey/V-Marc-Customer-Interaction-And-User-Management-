import sql from 'mssql';
import { initializeDatabase } from '../db/initialize';

export type RequestIDType = 'complaint' | 'enquiry';

export function getFinancialYear(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric',
    numberingSystem: 'latn',
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const startYear = month >= 4 ? year : year - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`;
}

export function formatRequestID(fiscalYear: string, number: number): string {
  return `VIL/${fiscalYear}/${number}`;
}

async function getLastSubmittedNumber(request: sql.Request, fiscalYear: string, typeCode: string): Promise<number | undefined> {
  const fiscalYearPrefix = `VIL/${fiscalYear}/`;
  const result = await request
    .input('requestIdPattern', sql.NVarChar(100), `${fiscalYearPrefix}${typeCode}%`)
    .input('suffixStart', sql.Int, fiscalYearPrefix.length + 1)
    .query<{ LastNumber: number | null }>(
      'SELECT MAX(TRY_CONVERT(INT, SUBSTRING(RequestId, @suffixStart, 20))) AS LastNumber FROM dbo.Requests WHERE RequestId LIKE @requestIdPattern',
    );
  return result.recordset[0]?.LastNumber ?? undefined;
}

/** Return the next ID without reserving it; only a successful request insert advances the sequence. */
export async function generateID(type: RequestIDType = 'complaint', date = new Date()): Promise<string> {
  const fiscalYear = getFinancialYear(date);
  const typeCode = type === 'complaint' ? '1' : '2';
  const firstNumber = Number(`${typeCode}0001`);
  const pool = await initializeDatabase();
  const lastSubmittedNumber = await getLastSubmittedNumber(pool.request(), fiscalYear, typeCode);
  const nextNumber = lastSubmittedNumber === undefined ? firstNumber : lastSubmittedNumber + 1;
  return formatRequestID(fiscalYear, nextNumber);
}

export { getLastSubmittedNumber };
