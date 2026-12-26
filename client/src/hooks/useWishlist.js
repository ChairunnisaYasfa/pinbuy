import { useState, useEffect, useCallback } from 'react';
import {
  fetchWishlist,
  createWishlistItem,
  syncWishlistItems,
  updateWishlistItem,
  deleteWishlistItem,
} from '../api/wishlistApi';
import {
  getGuestWishlist,
  setGuestWishlist,
  clearGuestWishlist,
} from '../utils/storage';

function generateGuestId() {
  return `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function useWishlist({ isAuthenticated, onNotify, onAuthExpired }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      if (!isAuthenticated) {
        setItems(getGuestWishlist());
        return;
      }

      // Auto-sync any guest items from sessionStorage on login/register
      const guestItems = getGuestWishlist();
      if (guestItems.length > 0) {
        const syncRes = await syncWishlistItems(guestItems);
        clearGuestWishlist();
        setItems(syncRes.items || []);
        onNotify?.(
          `${syncRes.syncedCount} pin dari Mode Tamu berhasil disinkronkan ke akun!`,
          'success'
        );
        return;
      }

      const data = await fetchWishlist();
      setItems(data.items || []);
    } catch (err) {
      if (err.status === 401) {
        onAuthExpired?.();
        setItems(getGuestWishlist());
        onNotify?.('Sesi login berakhir. Kembali ke Mode Tamu.', 'warning');
      } else {
        onNotify?.(err.message || 'Gagal memuat wishlist.', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, onNotify, onAuthExpired]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const addItem = useCallback(
    async (payload) => {
      if (!isAuthenticated) {
        const newItem = {
          id: generateGuestId(),
          name: payload.name,
          category: payload.category || 'Lainnya',
          priority: payload.priority || 'Medium',
          estimated_price: Number(payload.estimated_price) || 0,
          image_url: payload.image_url || '',
          is_purchased: false,
          online_stores: Array.isArray(payload.online_stores) ? payload.online_stores : [],
          offline_stores: Array.isArray(payload.offline_stores) ? payload.offline_stores : [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setItems((prev) => {
          const next = [newItem, ...prev];
          setGuestWishlist(next);
          return next;
        });
        return newItem;
      }

      const data = await createWishlistItem(payload);
      setItems((prev) => [data.item, ...prev]);
      return data.item;
    },
    [isAuthenticated]
  );

  const editItem = useCallback(
    async (id, payload) => {
      if (!isAuthenticated) {
        let updatedItem = null;
        setItems((prev) => {
          const next = prev.map((item) => {
            if (item.id !== id) return item;
            updatedItem = {
              ...item,
              ...payload,
              estimated_price:
                payload.estimated_price !== undefined
                  ? Number(payload.estimated_price) || 0
                  : item.estimated_price,
              updated_at: new Date().toISOString(),
            };
            return updatedItem;
          });
          setGuestWishlist(next);
          return next;
        });
        return updatedItem;
      }

      const data = await updateWishlistItem(id, payload);
      setItems((prev) => prev.map((item) => (item.id === id ? data.item : item)));
      return data.item;
    },
    [isAuthenticated]
  );

  const togglePurchased = useCallback(
    async (item) => {
      const nextStatus = !item.is_purchased;
      return editItem(item.id, { is_purchased: nextStatus });
    },
    [editItem]
  );

  const removeItem = useCallback(
    async (id) => {
      if (!isAuthenticated) {
        setItems((prev) => {
          const next = prev.filter((item) => item.id !== id);
          setGuestWishlist(next);
          return next;
        });
        return;
      }

      await deleteWishlistItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    },
    [isAuthenticated]
  );

  return {
    items,
    loading,
    reload: loadItems,
    addItem,
    editItem,
    togglePurchased,
    removeItem,
  };
}
