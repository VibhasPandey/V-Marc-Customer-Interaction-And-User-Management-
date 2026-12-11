import { jsonError, readJson } from '../../../../api/http';
import { createHelpDeskTicket, listHelpDeskTickets, type HelpDeskRecord } from '../../../../api/services/helpDesk';

export const runtime = 'nodejs';

export async function GET() {
  try {
    return Response.json(await listHelpDeskTickets());
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson<Omit<HelpDeskRecord, 'createdAt'>>(request);
    if (!body.ticketId || !body.form || !body.requester) {
      return Response.json({ error: 'Ticket ID, form, and requester are required.' }, { status: 400 });
    }
    await createHelpDeskTicket(body);
    return Response.json({ ticketId: body.ticketId }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
