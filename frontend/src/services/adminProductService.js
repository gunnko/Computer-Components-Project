import { apiFetch } from '../api/http';

export function createProduct(productData, token) {
  return apiFetch('/api/products', {
    method: 'POST',
    body: productData,
    token,
  });
}

export function updateProductStock(id, stock, token) {
  return apiFetch(`/api/products/${id}/stock?quantity=${encodeURIComponent(stock)}`, {
    method: 'PATCH',
    token,
  });
}

export function deleteProduct(id, token) {
  return apiFetch(`/api/products/${id}`, {
    method: 'DELETE',
    token,
  });
}