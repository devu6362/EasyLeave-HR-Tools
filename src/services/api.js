/**
 * REST API client for EasyLeave HR Tools.
 * Probes the Express backend health endpoint and handles standard JSON envelopes.
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function checkBackendHealth(timeoutMs = 2000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}/health`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    const data = await res.json().catch(() => null);
    return {
      reachable: true,
      dbConnected: Boolean(res.ok && data?.database?.connected),
      details: data,
    };
  } catch {
    return {
      reachable: false,
      dbConnected: false,
      details: null,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.details = payload.details || null;
    throw error;
  }

  return payload.data;
}
