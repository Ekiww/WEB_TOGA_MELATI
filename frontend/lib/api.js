import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export function getSession() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.localStorage.getItem('toga-session') || 'null');
  } catch {
    return null;
  }
}

export function saveSession(session) {
  window.localStorage.setItem('toga-session', JSON.stringify(session));
  window.dispatchEvent(new Event('toga-auth-change'));
}

export function clearSession() {
  window.localStorage.removeItem('toga-session');
  window.dispatchEvent(new Event('toga-auth-change'));
}

export async function api(path, options = {}) {
  const session = getSession();
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (session?.token) headers.set('Authorization', `Bearer ${session.token}`);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers, cache: 'no-store' });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend sedang berjalan.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Permintaan gagal diproses.');
  return payload;
}

export function cx(...values) {
  return twMerge(clsx(values));
}
