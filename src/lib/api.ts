const API_BASE = import.meta.env.VITE_API_URL ?? '';

type TokenGetter = () => Promise<string | null>;
let clerkGetToken: TokenGetter | null = null;

export function setClerkTokenGetter(fn: TokenGetter | null) { clerkGetToken = fn; }
export function getAccessToken(): string | null { return null; }
export function clearSession() {}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = clerkGetToken ? await clerkGetToken() : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const msg = typeof data.error === 'string' ? data.error : res.statusText;
    const err = new Error(msg || `Request failed (${res.status})`) as Error & { code?: string };
    if (data.code) err.code = data.code;
    throw err;
  }
  return data as T;
}
