import { API_BASE_URL } from '../config';

export async function apiFetch(path, { method = 'GET', body, token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    let message = 'Something went wrong. Please try again.';
    if (data?.message) {
      message = data.message;
    } else if (data?.messages && typeof data.messages === 'object') {
      message = Object.values(data.messages).join(' | ');
    }
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}