/**
 * Safe HTTP JSON parsing utility.
 * Guarantees that non-JSON responses (HTML error pages like "The page cannot be found",
 * 502/504 gateways, empty responses) never throw `Unexpected token 'T'` syntax errors.
 */

export async function safeResponseJson<T = any>(
  response: Response,
  fallback: T | null = null
): Promise<{ ok: boolean; data: T | null; error?: string }> {
  try {
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      const text = await response.text().catch(() => '');
      return {
        ok: false,
        data: fallback,
        error: text.length > 0 ? text.slice(0, 150) : `Non-JSON response (status ${response.status})`
      };
    }

    const data = await response.json();
    return {
      ok: response.ok,
      data,
      error: response.ok ? undefined : (data?.error || data?.message || `Request failed with status ${response.status}`)
    };
  } catch (err: any) {
    return {
      ok: false,
      data: fallback,
      error: err?.message || 'Failed to parse JSON payload'
    };
  }
}

export async function safeFetchJson<T = any>(
  input: RequestInfo | URL,
  init?: RequestInit,
  fallback: T | null = null
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  try {
    const response = await fetch(input, init);
    const parsed = await safeResponseJson<T>(response, fallback);
    return {
      ok: parsed.ok,
      status: response.status,
      data: parsed.data,
      error: parsed.error
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      data: fallback,
      error: err?.message || 'Network fetch failed'
    };
  }
}
