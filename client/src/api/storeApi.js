import { apiRequest } from './client';

export function searchStoresApi({ query, budget, lat, lng, refresh = false }) {
  const params = new URLSearchParams({ q: query });
  if (budget !== undefined && budget !== null && budget !== '' && Number(budget) > 0) {
    params.set('budget', String(Math.round(Number(budget))));
  }
  if (lat !== undefined && lat !== null && lat !== '') params.set('lat', String(lat));
  if (lng !== undefined && lng !== null && lng !== '') params.set('lng', String(lng));
  if (refresh) params.set('refresh', 'true');

  return apiRequest(`/stores/search?${params.toString()}`, { method: 'GET' });
}
