import { apiFetch } from '../api/http';

export function syncUser(payload, token) {
  return apiFetch('/api/users/sync', {
    method: 'POST',
    body: payload,
    token,
  });
}