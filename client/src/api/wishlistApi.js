import { apiRequest } from './client';

export function fetchWishlist() {
  return apiRequest('/wishlist', { method: 'GET' });
}

export function createWishlistItem(payload) {
  return apiRequest('/wishlist', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function syncWishlistItems(items) {
  return apiRequest('/wishlist/sync', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export function updateWishlistItem(id, payload) {
  return apiRequest(`/wishlist/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteWishlistItem(id) {
  return apiRequest(`/wishlist/${id}`, {
    method: 'DELETE',
  });
}
