import { jsonError, readJson } from '../../../../../api/http';
import { generateID, type RequestIDType } from '../../../../../api/services/generateID';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await readJson<{ type?: RequestIDType }>(request);
    const type = body.type ?? 'complaint';
    if (type !== 'complaint' && type !== 'enquiry') {
      return Response.json({ error: 'Request type must be complaint or enquiry.' }, { status: 400 });
    }
    return Response.json({ requestId: await generateID(type) });
  } catch (error) {
    return jsonError(error);
  }
}
