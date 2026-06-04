import { API_BASE } from './constants';

export const checkUsernameAvailable = async (username: string): Promise<boolean> => {
  const res = await fetch(`${API_BASE}/auth/is-valid`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });
  const body = await res.json();
  // found: true means username is already taken
  return !body.err && !body.found;
};

export const createUser = async (username: string): Promise<true | string> => {
  const res = await fetch(`${API_BASE}/auth/make-user`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
    credentials: 'include',
  });
  const body = await res.json();
  if (res.status === 200) return true;
  return body.err ?? 'An unknown error occurred.';
};

export const getUser = async (): Promise<string | null> => {
  const res = await fetch(`${API_BASE}/auth/get-user`, {
    method: 'GET',
    credentials: 'include',
  });
  const body = await res.json();
  if (body.err || !body.resp) return null;
  return body.resp.username as string;
};

export const deleteUser = async (): Promise<void> => {
  await fetch(`${API_BASE}/auth/delete-user`, {
    method: 'DELETE',
    credentials: 'include',
  });
};
