import { apiFetch } from '../api/http';

export function createOrder(orderRequest, token) {
  return apiFetch('/api/orders', {
    method: 'POST',
    body: orderRequest,
    token,
  });
}

export function getOrdersByUser(userId, token) {
  return apiFetch(`/api/orders/user/${userId}`, {
    token,
  });
}