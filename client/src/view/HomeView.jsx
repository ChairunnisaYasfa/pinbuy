import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Snackbar,
  Alert,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';

import GuestBanner from '../components/GuestBanner';
import Navbar from '../components/Navbar';
import PinCard from '../components/PinCard';
import AddPinModal from '../components/AddPinModal';
import StoreFinderModal from '../components/StoreFinderModal';
import AuthModal from '../components/AuthModal';

import { useAuth } from '../hooks/useAuth';
import { useWishlist } from '../hooks/useWishlist';
import { useStoreSearch } from '../hooks/useStoreSearch';
import { formatCompactIDR } from '../utils/formatCurrency';

const CATEGORIES = ['Semua', 'Fashion', 'Elektronik', 'Beauty', 'Hobi', 'Lainnya'];
const STATUS_FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'unpurchased', label: 'Belum Dibeli' },
  { key: 'purchased', label: 'Purchased' },
];

const QUICK_IDEAS = [
  'Charles & Keith Gabine Bag',
  'Keychron K2',
  'Sony WH-1000XM5',
  'Laneige Lip Sleeping Mask',
];

export default function HomeView() {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [prefillName, setPrefillName] = useState('');

  const [storeModalItem, setStoreModalItem] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const notify = useCallback((message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const { user, isAuthenticated, authLoading, login, register, logout } = useAuth();
  const { searchStores } = useStoreSearch();

  const {
    items,
    loading,
    addItem,
    editItem,
    togglePurchased,
    removeItem,
  } = useWishlist({
    isAuthenticated,
    onNotify: notify,
    onAuthExpired: logout,
  });

  // Summary metrics
  const stats = useMemo(() => {
    const total = items.length;
    const purchased = items.filter((i) => i.is_purchased).length;
    const unpurchased = total - purchased;
    const totalBudget = items.reduce(
      (sum, i) => sum + (i.is_purchased ? 0 : Number(i.estimated_price) || 0),
      0
    );
    return { total, purchased, unpurchased, totalBudget };
  }, [items]);

  // Filtered pins
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedStatus === 'purchased' && !item.is_purchased) {
        return false;
      }
      if (selectedStatus === 'unpurchased' && item.is_purchased) {
        return false;
      }
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !(item.category || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, searchQuery, selectedCategory, selectedStatus]);

  const handleResetAndScrollTop = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setSelectedStatus('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdd = (idea = '') => {
    setEditingItem(null);
    setPrefillName(typeof idea === 'string' ? idea : '');
    setAddModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setPrefillName('');
    setAddModalOpen(true);
  };

  const handleSavePin = async (payload, existing) => {
    if (existing) {
      await editItem(existing.id, payload);
      notify('Pin berhasil diperbarui.', 'success');
    } else {
      await addItem(payload);
      notify(`"${payload.name}" di-pin dengan opsi sesuai budget.`, 'success');
    }
  };

  const handleTogglePurchased = async (item) => {
    try {
      await togglePurchased(item);
      notify(
        item.is_purchased
          ? `"${item.name}" dikembalikan ke daftar wishlist.`
          : `"${item.name}" ditandai Purchased.`,
        'success'
      );
    } catch (err) {
      notify(err.message || 'Gagal memperbarui status.', 'error');
    }
  };

  const handleDelete = async (item) => {
    try {
      await removeItem(item.id);
      notify(`"${item.name}" dihapus dari board.`, 'info');
    } catch (err) {
      notify(err.message || 'Gagal menghapus pin.', 'error');
    }
  };

  const handleStoresUpdated = async (itemId, storeFields) => {
    try {
      const updated = await editItem(itemId, storeFields);
      if (updated) {
        setStoreModalItem(updated);
      }
    } catch {
      // Non-fatal; UI already shows fresh results
    }
  };

  const handleLogin = async (creds) => {
    await login(creds);
    notify('Login berhasil! Selamat datang kembali.', 'success');
  };

  const handleRegister = async (creds) => {
    await register(creds);
    notify('Akun berhasil dibuat! Wishlist kamu kini tersimpan.', 'success');
  };

  const handleLogout = () => {
    logout();
    setBannerDismissed(false);
    notify('Berhasil logout. Kembali ke Mode Tamu.', 'info');
  };

  return (
    <Box sx={{ minHeight: '100vh', pb: 10 }}>
      {/* Subtle Guest Mode Strip */}
      {!isAuthenticated ? (
        <GuestBanner
          open={!bannerDismissed}
          onClose={() => setBannerDismissed(true)}
          onLoginClick={() => setAuthModalOpen(true)}
          guestCount={items.length}
        />
      ) : null}

      {/* Glass Sticky Navbar */}
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLogoClick={handleResetAndScrollTop}
        onAddClick={() => handleOpenAdd('')}
        user={user}
        isAuthenticated={isAuthenticated}
        onLoginClick={() => setAuthModalOpen(true)}
        onLogoutClick={handleLogout}
      />

      {/* Main Container */}
      <Box
        sx={{
          maxWidth: 1400,
          mx: 'auto',
          px: { xs: 2, sm: 2.8, md: 3.5 },
          pt: { xs: 3, sm: 4 },
        }}
      >
        {/* Editorial Summary Bar (Clean Typography + Hairline Dividers, NO boxy icons) */}
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2.5,
            pb: 3,
            mb: 3,
            borderBottom: '1px solid rgba(28, 25, 23, 0.08)',
          }}
        >
          <Box>
            <Typography
              sx={{
                fontFamily: `'Plus Jakarta Sans', sans-serif`,
                fontWeight: 800,
                fontSize: { xs: '1.65rem', sm: '2.1rem' },
                letterSpacing: '-0.035em',
                lineHeight: 1.08,
                color: '#1C1917',
              }}
            >
              Curated{' '}
              <Box
                component="span"
                className="font-editorial"
                sx={{
                  fontSize: { xs: '1.9rem', sm: '2.4rem' },
                  color: '#C85A32',
                  letterSpacing: '0em',
                }}
              >
                wishlist
              </Box>{' '}
              board.
            </Typography>
          </Box>

          {/* Editorial Metrics Strip */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: { xs: 2, sm: 3 },
            }}
          >
            <Box>
              <Typography
                variant="caption"
                sx={{ color: '#78716C', fontSize: '0.7rem', letterSpacing: '0.04em', textTransform: 'uppercase', display: 'block' }}
              >
                Saved Pins
              </Typography>
              <Typography
                sx={{
                  fontFamily: `'Plus Jakarta Sans', sans-serif`,
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: '#1C1917',
                  lineHeight: 1.2,
                }}
              >
                {stats.total}
              </Typography>
            </Box>

            <Box sx={{ width: '1px', height: 26, bgcolor: 'rgba(28, 25, 23, 0.1)' }} />

            <Box>
              <Typography
                variant="caption"
                sx={{ color: '#78716C', fontSize: '0.7rem', letterSpacing: '0.04em', textTransform: 'uppercase', display: 'block' }}
              >
                In Progress
              </Typography>
              <Typography
                sx={{
                  fontFamily: `'Plus Jakarta Sans', sans-serif`,
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: '#1C1917',
                  lineHeight: 1.2,
                }}
              >
                {stats.unpurchased}
              </Typography>
            </Box>

            <Box sx={{ width: '1px', height: 26, bgcolor: 'rgba(28, 25, 23, 0.1)' }} />

            <Box>
              <Typography
                variant="caption"
                sx={{ color: '#78716C', fontSize: '0.7rem', letterSpacing: '0.04em', textTransform: 'uppercase', display: 'block' }}
              >
                Purchased
              </Typography>
              <Typography
                sx={{
                  fontFamily: `'Plus Jakarta Sans', sans-serif`,
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: '#4D6B53',
                  lineHeight: 1.2,
                }}
              >
                {stats.purchased}
              </Typography>
            </Box>

            <Box sx={{ width: '1px', height: 26, bgcolor: 'rgba(28, 25, 23, 0.1)' }} />

            <Box>
              <Typography
                variant="caption"
                sx={{ color: '#78716C', fontSize: '0.7rem', letterSpacing: '0.04em', textTransform: 'uppercase', display: 'block' }}
              >
                Target Budget
              </Typography>
              <Typography
                sx={{
                  fontFamily: `'DM Sans', sans-serif`,
                  fontWeight: 700,
                  fontSize: '1.08rem',
                  color: '#1C1917',
                  lineHeight: 1.2,
                }}
              >
                {formatCompactIDR(stats.totalBudget)}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Glass Pill Filter Bar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: { xs: 'wrap', md: 'nowrap' },
            justifyContent: 'space-between',
            mb: 3.2,
          }}
        >
          <Box
            className="hide-scrollbar"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.8,
              overflowX: 'auto',
              pb: 0.3,
            }}
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <Box
                  key={cat}
                  component="button"
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className="pb-press"
                  sx={{
                    px: 2,
                    py: 0.72,
                    borderRadius: 9999,
                    border: '1px solid',
                    borderColor: active
                      ? '#1C1917'
                      : 'rgba(28, 25, 23, 0.09)',
                    bgcolor: active
                      ? '#1C1917'
                      : 'rgba(255, 255, 255, 0.62)',
                    backdropFilter: 'blur(12px)',
                    color: active ? '#F6F2EB' : '#57534E',
                    fontFamily: `'Plus Jakarta Sans', sans-serif`,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    '&:hover': {
                      bgcolor: active ? '#2E2925' : 'rgba(255, 255, 255, 0.9)',
                      color: active ? '#F6F2EB' : '#1C1917',
                    },
                  }}
                >
                  {cat}
                </Box>
              );
            })}
          </Box>

          <Box
            className="hide-scrollbar"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              p: 0.45,
              borderRadius: 9999,
              bgcolor: '#EFEAE1',
              border: '1px solid rgba(28, 25, 23, 0.06)',
              overflowX: 'auto',
              flexShrink: 0,
            }}
          >
            {STATUS_FILTERS.map((st) => {
              const active = selectedStatus === st.key;
              return (
                <Box
                  key={st.key}
                  component="button"
                  type="button"
                  onClick={() => setSelectedStatus(st.key)}
                  sx={{
                    px: 1.7,
                    py: 0.55,
                    borderRadius: 9999,
                    border: 'none',
                    bgcolor: active ? '#FDFBF7' : 'transparent',
                    color: active ? '#1C1917' : '#78716C',
                    boxShadow: active ? '0 2px 8px rgba(28, 25, 23, 0.07)' : 'none',
                    fontFamily: `'Plus Jakarta Sans', sans-serif`,
                    fontSize: '0.76rem',
                    fontWeight: active ? 700 : 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {st.label}
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Warm Cream Shimmer Skeletons */}
        {loading ? (
          <Box className="pin-masonry">
            {[290, 230, 320, 260].map((h, i) => (
              <Box
                key={i}
                className="pin-masonry-item"
                sx={{
                  borderRadius: '22px',
                  overflow: 'hidden',
                  bgcolor: '#FDFBF7',
                  border: '1px solid rgba(28, 25, 23, 0.06)',
                }}
              >
                <Box className="cream-skeleton" sx={{ height: h }} />
                <Box sx={{ p: 2 }}>
                  <Box className="cream-skeleton" sx={{ height: 16, width: '74%', borderRadius: 2, mb: 1 }} />
                  <Box className="cream-skeleton" sx={{ height: 14, width: '44%', borderRadius: 2 }} />
                </Box>
              </Box>
            ))}
          </Box>
        ) : filteredItems.length === 0 ? (
          /* Editorial Empty State */
          <Box
            sx={{
              bgcolor: '#FDFBF7',
              borderRadius: '28px',
              border: '1px solid rgba(28, 25, 23, 0.08)',
              py: { xs: 8, sm: 10 },
              px: { xs: 3, sm: 5 },
              textAlign: 'center',
              maxWidth: 680,
              mx: 'auto',
              mt: 2,
            }}
          >
            <Typography
              sx={{
                fontFamily: `'Instrument Serif', Georgia, serif`,
                fontStyle: 'italic',
                fontSize: { xs: '2.2rem', sm: '2.9rem' },
                lineHeight: 1.08,
                color: '#1C1917',
                mb: 1.2,
              }}
            >
              {items.length === 0
                ? 'Ruang kosong untuk hal yang kamu mau.'
                : 'Belum ada pin yang cocok.'}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: '#78716C',
                maxWidth: 440,
                mx: 'auto',
                mb: 3.5,
                lineHeight: 1.65,
                fontSize: '0.92rem',
              }}
            >
              {items.length === 0
                ? 'Tambahkan barang impianmu lengkap dengan target budget — kami susun opsi visual dan toko terbaiknya otomatis.'
                : 'Coba ubah kata kunci pencarian, kategori, atau status filter untuk melihat koleksi lainnya.'}
            </Typography>

            {items.length === 0 ? (
              <>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<AddRoundedIcon />}
                  onClick={() => handleOpenAdd('')}
                  sx={{ px: 3.6, py: 1.2, mb: 4 }}
                >
                  Pin Barang Pertama
                </Button>

                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#A8A29E',
                      fontWeight: 600,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      display: 'block',
                      mb: 1.4,
                    }}
                  >
                    Coba cepat inspirasi ini
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 0.9,
                      justifyContent: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    {QUICK_IDEAS.map((idea) => (
                      <Box
                        key={idea}
                        component="button"
                        type="button"
                        onClick={() => handleOpenAdd(idea)}
                        className="pb-press"
                        sx={{
                          px: 1.8,
                          py: 0.72,
                          borderRadius: 9999,
                          border: '1px solid rgba(28, 25, 23, 0.1)',
                          bgcolor: '#F6F2EB',
                          color: '#57534E',
                          fontFamily: `'DM Sans', sans-serif`,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          '&:hover': {
                            borderColor: '#C85A32',
                            color: '#1C1917',
                            bgcolor: 'rgba(200, 90, 50, 0.08)',
                          },
                        }}
                      >
                        + {idea}
                      </Box>
                    ))}
                  </Box>
                </Box>
              </>
            ) : (
              <Button
                variant="outlined"
                onClick={handleResetAndScrollTop}
                sx={{ px: 3.2, py: 0.95 }}
              >
                Reset Filter
              </Button>
            )}
          </Box>
        ) : (
          /* Pinterest / Cosmos-style Masonry Grid */
          <Box className="pin-masonry">
            {filteredItems.map((item, idx) => (
              <PinCard
                key={item.id}
                index={idx}
                item={item}
                onTogglePurchased={handleTogglePurchased}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
                onOpenStores={(selected) => setStoreModalItem(selected)}
              />
            ))}
          </Box>
        )}
      </Box>

      {/* Modals */}
      <AddPinModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleSavePin}
        editingItem={editingItem}
        prefillName={prefillName}
        searchStores={searchStores}
      />

      <StoreFinderModal
        open={Boolean(storeModalItem)}
        onClose={() => setStoreModalItem(null)}
        item={storeModalItem}
        searchStores={searchStores}
        onStoresUpdated={handleStoresUpdated}
        onNotify={notify}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        authLoading={authLoading}
        guestCount={!isAuthenticated ? items.length : 0}
      />

      {/* Minimal Toast Notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3400}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            borderRadius: 9999,
            fontFamily: `'DM Sans', sans-serif`,
            fontWeight: 600,
            px: 2.4,
            bgcolor:
              snackbar.severity === 'success'
                ? '#1C1917'
                : snackbar.severity === 'info'
                ? '#44403C'
                : snackbar.severity === 'warning'
                ? '#C85A32'
                : '#991B1B',
            color: '#F6F2EB',
            boxShadow: '0 12px 30px rgba(28, 25, 23, 0.2)',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
