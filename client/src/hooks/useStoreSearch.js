import { useState, useCallback, useRef } from 'react';
import { searchStoresApi } from '../api/storeApi';

function getBrowserCoordinates() {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        // User denied or location unavailable — proceed gracefully without coords
        resolve(null);
      },
      {
        enableHighAccuracy: false,
        timeout: 4000,
        maximumAge: 10 * 60 * 1000, // cache coords for 10 min
      }
    );
  });
}

export function useStoreSearch() {
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const coordsCacheRef = useRef(undefined);

  const resolveCoords = useCallback(async (lat, lng) => {
    if (lat !== undefined && lng !== undefined && lat !== '' && lng !== '') {
      return { lat, lng };
    }
    if (coordsCacheRef.current !== undefined) {
      return coordsCacheRef.current;
    }
    const coords = await getBrowserCoordinates();
    coordsCacheRef.current = coords;
    return coords;
  }, []);

  const searchStores = useCallback(
    async ({ query, budget, lat, lng, refresh = false }) => {
      if (!query || !query.trim()) return null;
      setSearching(true);
      setError('');
      try {
        const coords = await resolveCoords(lat, lng);
        const data = await searchStoresApi({
          query: query.trim(),
          budget,
          lat: coords?.lat,
          lng: coords?.lng,
          refresh,
        });
        return data;
      } catch (err) {
        setError(err.message || 'Gagal mencari rekomendasi toko.');
        throw err;
      } finally {
        setSearching(false);
      }
    },
    [resolveCoords]
  );

  return {
    searching,
    error,
    searchStores,
  };
}
