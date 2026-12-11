export function jsonError(error: unknown): Response {
  const message = error instanceof Error ? error.message : 'Unexpected server error.';
  const configurationError = message.startsWith('SQL Server is not configured.');
  console.error('[api]', error);
  return Response.json(
    { error: configurationError ? message : 'The database request failed.' },
    { status: configurationError ? 503 : 500 },
  );
}

export async function readJson<T>(request: Request): Promise<T> {
  return await request.json() as T;
}
