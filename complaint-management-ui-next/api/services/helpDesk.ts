import sql from 'mssql';
import { initializeDatabase } from '../db/initialize';

export type HelpDeskRecord = {
  ticketId: string;
  form: {
    ticketId: string; department: string; priority: string; summary: string; description: string;
    attachments: string; expectedDueDate: string; followUpMessage: string; assignee: string; assigneeDepartment: string;
  };
  requester: { employeeId: string; name: string; email: string; phone: string; department: string; branch: string };
  createdAt: string;
};

export async function createHelpDeskTicket(record: Omit<HelpDeskRecord, 'createdAt'>): Promise<void> {
  const pool = await initializeDatabase();
  await pool.request()
    .input('id', sql.NVarChar(80), record.ticketId)
    .input('form', sql.NVarChar(sql.MAX), JSON.stringify(record.form))
    .input('requester', sql.NVarChar(sql.MAX), JSON.stringify(record.requester))
    .query('INSERT INTO dbo.HelpDeskTickets (TicketId, FormDataJson, RequesterJson) VALUES (@id, @form, @requester)');
}

export async function listHelpDeskTickets(): Promise<HelpDeskRecord[]> {
  const pool = await initializeDatabase();
  const result = await pool.request().query<{
    TicketId: string; FormDataJson: string; RequesterJson: string; CreatedAt: Date;
  }>('SELECT TicketId, FormDataJson, RequesterJson, CreatedAt FROM dbo.HelpDeskTickets ORDER BY CreatedAt DESC');
  return result.recordset.map((row) => ({
    ticketId: row.TicketId,
    form: JSON.parse(row.FormDataJson),
    requester: JSON.parse(row.RequesterJson),
    createdAt: new Date(row.CreatedAt).toISOString(),
  }));
}
