import { jsonError, readJson } from '../../../../api/http';
import { createRequestRecord, listRequests, RequestIdConflictError } from '../../../../api/services/requests';
import type { RequestFormData } from '@/lib/requestForm';

export const runtime = 'nodejs';

export async function GET() {
  try {
    return Response.json(await listRequests());
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson<{ form: RequestFormData; id: string }>(request);
    if (!body.form || !body.id) return Response.json({ error: 'Request form and ID are required.' }, { status: 400 });
    return Response.json(await createRequestRecord(body.form, body.id), { status: 201 });
  } catch (error) {
    if (error instanceof RequestIdConflictError) {
      return Response.json({ error: error.message, requestId: error.nextRequestId }, { status: 409 });
    }
    return jsonError(error);
  }
}
