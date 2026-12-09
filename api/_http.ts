import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

export type ApiResponse = ServerResponse<IncomingMessage>;

/**
 * Writes a JSON response with consistent Content-Type and HTTP status code.
 */
export function sendJson(res: ApiResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readRawBody(req: ApiRequest): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * Enforces POST method and parses the JSON request body across Node http & Vercel runtimes.
 */
export async function requirePostJson<T extends Record<string, unknown>>(
  req: ApiRequest,
  res: ApiResponse
): Promise<T | null> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return null;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return null;
  }

  try {
    if (req.body !== undefined) {
      if (typeof req.body === 'string') {
        const trimmed = req.body.trim();
        return (trimmed ? JSON.parse(trimmed) : {}) as T;
      }
      if (Buffer.isBuffer(req.body)) {
        const trimmed = req.body.toString('utf8').trim();
        return (trimmed ? JSON.parse(trimmed) : {}) as T;
      }
      if (typeof req.body === 'object' && req.body !== null) {
        return req.body as T;
      }
    }

    const raw = (await readRawBody(req)).trim();
    return (raw ? JSON.parse(raw) : {}) as T;
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON request body.' });
    return null;
  }
}
