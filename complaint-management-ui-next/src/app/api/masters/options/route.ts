import { jsonError, readJson } from '../../../../../api/http';
import { getMasterOptionSets, saveMasterOptionSet } from '../../../../../api/services/masterOptions';

export const runtime = 'nodejs';

export async function GET() {
  try {
    return Response.json(await getMasterOptionSets());
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const body = await readJson<{ key: string; parent?: string; options: string[] }>(request);
    if (!body.key || !Array.isArray(body.options)) {
      return Response.json({ error: 'Master key and options are required.' }, { status: 400 });
    }
    await saveMasterOptionSet(body.key, body.parent, body.options);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
