import { jsonError, readJson } from '../../../../../api/http';
import { updateRequestRecord } from '../../../../../api/services/requests';
import type { RequestFormData } from '@/lib/requestForm';

export const runtime = 'nodejs';

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const [{ id }, body] = await Promise.all([
      context.params,
      readJson<{ form: RequestFormData }>(request),
    ]);
    if (!body.form) return Response.json({ error: 'Request form is required.' }, { status: 400 });
    const updated = await updateRequestRecord(id, body.form);
    return updated ? Response.json(updated) : Response.json({ error: 'Request not found.' }, { status: 404 });
  } catch (error) {
    return jsonError(error);
  }
}
