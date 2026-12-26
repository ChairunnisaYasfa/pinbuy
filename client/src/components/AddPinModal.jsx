import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  InputAdornment,
  Alert,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { formatCompactIDR } from '../utils/formatCurrency';

const CATEGORIES = ['Fashion', 'Elektronik', 'Beauty', 'Hobi', 'Lainnya'];
const PRIORITIES = [
  { value: 'High', label: 'High — Prioritas Utama' },
  { value: 'Medium', label: 'Medium — Menabung Dulu' },
  { value: 'Low', label: 'Low — Santai' },
];

const BUDGET_PRESETS = [250000, 500000, 1000000, 1500000, 3000000, 5000000];

export default function AddPinModal({
  open,
  onClose,
  onSave,
  editingItem,
  prefillName = '',
  searchStores,
}) {
  const isEdit = Boolean(editingItem);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Lainnya');
  const [priority, setPriority] = useState('Medium');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingItem) {
      setName(editingItem.name || '');
      setCategory(editingItem.category || 'Lainnya');
      setPriority(editingItem.priority || 'Medium');
      setEstimatedPrice(
        Number(editingItem.estimated_price) > 0
          ? String(Math.round(Number(editingItem.estimated_price)))
          : ''
      );
      setImageUrl(editingItem.image_url || '');
    } else {
      setName(prefillName || '');
      setCategory('Lainnya');
      setPriority('Medium');
      setEstimatedPrice('');
      setImageUrl('');
    }
  }, [open, editingItem, prefillName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Nama barang wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      let onlineStores = editingItem?.online_stores || [];
      let offlineStores = editingItem?.offline_stores || [];
      let finalImageUrl = imageUrl.trim();
      let finalPrice = Number(estimatedPrice) || 0;
      let finalCategory = category;

      const nameChanged =
        trimmedName.toLowerCase() !== (editingItem?.name || '').toLowerCase();
      const budgetChanged =
        Number(editingItem?.estimated_price || 0) !== finalPrice;

      const shouldFetchStores =
        !isEdit || nameChanged || budgetChanged || onlineStores.length === 0;

      if (shouldFetchStores && searchStores) {
        try {
          const storeData = await searchStores({
            query: trimmedName,
            budget: finalPrice > 0 ? finalPrice : undefined,
          });
          if (storeData) {
            onlineStores = storeData.onlineStores || storeData.online_stores || [];
            offlineStores = storeData.offlineStores || storeData.offline_stores || [];
            const suggestedImg =
              storeData.imageUrl ||
              storeData.galleryImages?.[0] ||
              storeData.suggested_image_url;
            const suggestedPrice = storeData.suggestedPrice || storeData.suggested_price;
            const suggestedCat = storeData.categorySuggestion || storeData.category_suggestion;

            if (!finalImageUrl && suggestedImg) {
              finalImageUrl = suggestedImg;
            }
            if (!finalPrice && suggestedPrice) {
              finalPrice = suggestedPrice;
            }
            if (!isEdit && category === 'Lainnya' && suggestedCat) {
              if (CATEGORIES.includes(suggestedCat)) {
                finalCategory = suggestedCat;
              }
            }
          }
        } catch {
          // Allow saving pin even if store search fails momentarily
        }
      }

      await onSave(
        {
          name: trimmedName,
          category: finalCategory,
          priority,
          estimated_price: finalPrice,
          image_url: finalImageUrl,
          online_stores: onlineStores,
          offline_stores: offlineStores,
        },
        editingItem
      );
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan pin wishlist.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            px: 3,
            pt: 3,
            pb: 1,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontFamily: `'Plus Jakarta Sans', sans-serif`,
                fontWeight: 800,
                fontSize: '1.25rem',
                letterSpacing: '-0.03em',
                color: '#1C1917',
                lineHeight: 1.2,
              }}
            >
              {isEdit ? 'Edit pin wishlist' : 'Tambah pin baru'}
              <Box component="span" sx={{ color: '#C85A32' }}>
                .
              </Box>
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: '#78716C', mt: 0.4, fontSize: '0.84rem' }}
            >
              {isEdit
                ? 'Perbarui detail barang atau sesuaikan target budget kamu.'
                : 'Kami otomatis mencarikan 4–6 opsi visual sesuai budget.'}
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            disabled={submitting}
            size="small"
            sx={{
              color: '#78716C',
              bgcolor: '#EFEAE1',
              '&:hover': { bgcolor: '#E5DFD3', color: '#1C1917' },
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{ px: 3, pt: 1.5, pb: 1, display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          {error ? (
            <Alert
              severity="error"
              sx={{
                borderRadius: 3,
                bgcolor: 'rgba(200, 90, 50, 0.1)',
                color: '#8C381B',
                border: '1px solid rgba(200, 90, 50, 0.2)',
              }}
            >
              {error}
            </Alert>
          ) : null}

          <TextField
            label="Nama Barang"
            placeholder="Contoh: Charles & Keith Gabine Bag, Keychron K2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            fullWidth
          />

          <Box>
            <TextField
              label="Target Budget (IDR)"
              type="number"
              placeholder="Kosongkan untuk estimasi otomatis"
              value={estimatedPrice}
              onChange={(e) => setEstimatedPrice(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment
                    position="start"
                    sx={{ color: '#78716C', fontWeight: 600 }}
                  >
                    Rp
                  </InputAdornment>
                ),
              }}
              inputProps={{ min: 0, step: 10000 }}
              fullWidth
            />
            {/* Quick-pick budget pills */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.7,
                flexWrap: 'wrap',
                mt: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: '#78716C', fontWeight: 600, mr: 0.3 }}
              >
                Quick pick:
              </Typography>
              {BUDGET_PRESETS.map((preset) => {
                const active = Number(estimatedPrice) === preset;
                return (
                  <Box
                    key={preset}
                    component="button"
                    type="button"
                    onClick={() => setEstimatedPrice(String(preset))}
                    sx={{
                      px: 1.2,
                      py: 0.4,
                      borderRadius: 9999,
                      border: '1px solid',
                      borderColor: active
                        ? '#1C1917'
                        : 'rgba(28, 25, 23, 0.1)',
                      bgcolor: active ? '#1C1917' : 'rgba(255, 255, 255, 0.65)',
                      color: active ? '#F6F2EB' : '#57534E',
                      fontFamily: `'DM Sans', sans-serif`,
                      fontSize: '0.73rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                      '&:hover': {
                        borderColor: '#1C1917',
                        color: active ? '#F6F2EB' : '#1C1917',
                      },
                    }}
                  >
                    {formatCompactIDR(preset)}
                  </Box>
                );
              })}
            </Box>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 1.8,
            }}
          >
            <TextField
              select
              label="Kategori"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              fullWidth
            >
              {CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Prioritas"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              fullWidth
            >
              {PRIORITIES.map((p) => (
                <MenuItem key={p.value} value={p.value}>
                  {p.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <TextField
            label="URL Gambar Kustom (opsional)"
            placeholder="Kosongkan untuk galeri otomatis dari rekomendasi"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            fullWidth
          />

          {!isEdit ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.1,
                px: 1.8,
                py: 1.2,
                borderRadius: '16px',
                bgcolor: 'rgba(77, 107, 83, 0.09)',
                border: '1px solid rgba(77, 107, 83, 0.14)',
                color: '#3A523F',
              }}
            >
              <AutoAwesomeRoundedIcon sx={{ fontSize: 17, flexShrink: 0 }} />
              <Typography variant="caption" fontWeight={600} sx={{ lineHeight: 1.45 }}>
                PinBuy otomatis menyusun galeri produk & menandai opsi yang pas dengan target budget kamu.
              </Typography>
            </Box>
          ) : null}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1 }}>
          <Button
            onClick={onClose}
            disabled={submitting}
            sx={{ color: '#78716C', px: 2.5 }}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={submitting}
            startIcon={
              submitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : null
            }
            sx={{ px: 3.2, py: 1 }}
          >
            {submitting
              ? isEdit
                ? 'Menyimpan...'
                : 'Menyiapkan galeri...'
              : isEdit
              ? 'Simpan Perubahan'
              : 'Pin & Cari Opsi'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
