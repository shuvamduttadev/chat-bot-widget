const rawApiBaseUrl = (
  import.meta.env.VITE_BASE_ENDPOINT ||
  import.meta.env.VITE_ENDPOINT ||
  ''
).replace(/\/$/, '');

export function getApiBaseUrl() {
  if (!rawApiBaseUrl) {
    return '';
  }
  if (typeof window === 'undefined') return rawApiBaseUrl;
  // const host = window.location.hostname;
  // if (host === '127.0.0.1' && rawApiBaseUrl.includes('localhost')) {
  //   return rawApiBaseUrl.replace('localhost', '127.0.0.1');
  // }
  // if (host === 'localhost' && rawApiBaseUrl.includes('127.0.0.1')) {
  //   return rawApiBaseUrl.replace('127.0.0.1', 'localhost');
  // }
  return rawApiBaseUrl;
}

function buildApiUrl(path) {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (!base) {
    console.error(
      '[ChatBot] VITE_BASE_ENDPOINT is not set. API requests will fail. ' +
        'Add VITE_BASE_ENDPOINT=http://localhost:8000/v1 to your .env file.'
    );
    return normalizedPath;
  }

  return `${base}${normalizedPath}`;
}

async function parseJsonResponse(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response (${res.status}): ${text.slice(0, 120)}`);
  }
}

/**
 * @param {string} path - Path from env (e.g. /chatbot/widgets/mount), appended to VITE_BASE_ENDPOINT
 * @param {{ method?: string, body?: object, headers?: Record<string, string>, signal?: AbortSignal }} options
 */
export async function apiRequest(path, options = {}) {
  const url = buildApiUrl(path);
  const { method = 'GET', body, headers = {}, signal } = options;

  const res = await fetch(url, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body != null ? JSON.stringify(body) : undefined,
    signal,
  });

  const json = await parseJsonResponse(res);

  if (!res.ok) {
    throw new Error(json?.error?.message || json?.message || `HTTP ${res.status}`);
  }

  if (json.success === false) {
    throw new Error(json?.error?.message || json?.message || 'Request failed');
  }

  return json.data !== undefined ? json.data : json;
}
