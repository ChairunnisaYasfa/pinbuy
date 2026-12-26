import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Button,
  Alert,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import { formatIDR } from '../utils/formatCurrency';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

const ONLINE_FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'budget', label: 'Sesuai Budget' },
  { key: 'cheapest', label: 'Termurah' },
];

function StoreGridSkeleton() {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        gap: 1.6,
        mt: 0.5,
      }}
    >
      {[1, 2, 3, 4].map((k) => (
        <Box
          key={k}
          sx={{
            borderRadius: '18px',
            overflow: 'hidden',
            border: '1px solid rgba(28, 25, 23, 0.07)',
            bgcolor: '#F6F2EB',
          }}
        >
          <Box className="cream-skeleton" sx={{ height: 150 }} />
          <Box sx={{ p: 1.6 }}>
            <Box className="cream-skeleton" sx={{ height: 14, width: '75%', borderRadius: 1, mb: 1 }} />
            <Box className="cream-skeleton" sx={{ height: 12, width: '45%', borderRadius: 1, mb: 1.5 }} />
            <Box className="cream-skeleton" sx={{ height: 32, width: '100%', borderRadius: 99 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function getBudgetBadgeInfo(store, targetBudget) {
  const numericBudget = Number(targetBudget) || 0;
  const price = Number(store.price) || 0;

  if (store.budgetMatch === 'under_budget' || (numericBudget > 0 && price > 0 && price <= numericBudget)) {
    return {
      label: 'Pas Budget',
      bg: 'rgba(77, 107, 83, 0.14)',
      color: '#3A523F',
    };
  }
  if (
    store.budgetMatch === 'near_budget' ||
    (numericBudget > 0 && price > numericBudget && price <= numericBudget * 1.15)
  ) {
    return {
      label: 'Mendekati Budget',
      bg: 'rgba(200, 90, 50, 0.11)',
      color: '#9A4322',
    };
  }
  if (store.budgetMatch === 'over_budget' || (numericBudget > 0 && price > numericBudget * 1.15)) {
    return {
      label: 'Di Atas Budget',
      bg: 'rgba(28, 25, 23, 0.07)',
      color: '#78716C',
    };
  }
  return null;
}

export default function StoreFinderModal({
  open,
  onClose,
  item,
  searchStores,
  onStoresUpdated,
  onNotify,
}) {
  const [tab, setTab] = useState('online');
  const [onlineFilter, setOnlineFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [onlineStores, setOnlineStores] = useState([]);
  const [offlineStores, setOfflineStores] = useState([]);
  const [warning, setWarning] = useState('');
  const [source, setSource] = useState('');
  const [error, setError] = useState('');
  const [failedImgs, setFailedImgs] = useState({});

  useEffect(() => {
    if (!open || !item) return;
    setTab('online');
    setOnlineFilter('all');
    setError('');
    setWarning('');
    setSource('');
    setOnlineStores(Array.isArray(item.online_stores) ? item.online_stores : []);
    setOfflineStores(Array.isArray(item.offline_stores) ? item.offline_stores : []);

    if (
      (!item.online_stores || item.online_stores.length === 0) &&
      (!item.offline_stores || item.offline_stores.length === 0)
    ) {
      handleRefresh(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id]);

  const handleRefresh = async (forceRefresh = true) => {
    if (!item) return;
    setLoading(true);
    setError('');
    setWarning('');
    try {
      const data = await searchStores({
        query: item.name,
        budget: Number(item.estimated_price) > 0 ? Number(item.estimated_price) : undefined,
        refresh: forceRefresh,
      });
      const nextOnline = data?.onlineStores || data?.online_stores || [];
      const nextOffline = data?.offlineStores || data?.offline_stores || [];
      setOnlineStores(nextOnline);
      setOfflineStores(nextOffline);
      setSource(data?.source || '');
      if (data?.warning) {
        setWarning(data.warning);
      }
      await onStoresUpdated?.(item.id, {
        online_stores: nextOnline,
        offline_stores: nextOffline,
      });
      if (forceRefresh) {
        onNotify?.(
          data?.warning
            ? 'Menampilkan data mock sementara (cek warning).'
            : 'Rekomendasi produk berhasil diperbarui.',
          data?.warning ? 'warning' : 'success'
        );
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat ulang rekomendasi toko.');
    } finally {
      setLoading(false);
    }
  };

  const displayedOnlineStores = useMemo(() => {
    const budget = Number(item?.estimated_price) || 0;
    let list = [...onlineStores];

    if (onlineFilter === 'budget') {
      list = list.filter((s) => {
        if (s.budgetMatch === 'under_budget') return true;
        if (s.budgetMatch === 'over_budget' || s.budgetMatch === 'near_budget') return false;
        return budget > 0 ? Number(s.price) <= budget : true;
      });
    } else if (onlineFilter === 'cheapest') {
      list.sort(
        (a, b) =>
          (Number(a.price) || Number.MAX_SAFE_INTEGER) -
          (Number(b.price) || Number.MAX_SAFE_INTEGER)
      );
    }

    return list;
  }, [onlineStores, onlineFilter, item?.estimated_price]);

  if (!item) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      {/* Header */}
      <DialogTitle
        sx={{
          px: { xs: 2.2, sm: 3 },
          pt: 2.6,
          pb: 1.8,
          borderBottom: '1px solid rgba(28, 25, 23, 0.07)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.6, minWidth: 0 }}>
          <Box
            component="img"
            src={item.image_url || FALLBACK_IMAGE}
            alt={item.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            sx={{
              width: 54,
              height: 54,
              borderRadius: '14px',
              objectFit: 'cover',
              flexShrink: 0,
              bgcolor: '#EFEAE1',
              border: '1px solid rgba(28, 25, 23, 0.06)',
            }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: `'Instrument Serif', Georgia, serif`,
                fontStyle: 'italic',
                fontSize: '0.96rem',
                color: '#C85A32',
                lineHeight: 1.1,
              }}
            >
              Where to buy
            </Typography>
            <Typography
              noWrap
              sx={{
                fontFamily: `'Plus Jakarta Sans', sans-serif`,
                fontWeight: 800,
                fontSize: { xs: '1.02rem', sm: '1.15rem' },
                letterSpacing: '-0.025em',
                color: '#1C1917',
                lineHeight: 1.25,
              }}
            >
              {item.name}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: '#78716C', fontWeight: 500, fontSize: '0.78rem' }}
            >
              Target budget:{' '}
              <Box component="span" sx={{ color: '#1C1917', fontWeight: 700 }}>
                {Number(item.estimated_price) > 0
                  ? formatIDR(item.estimated_price)
                  : 'Belum diatur'}
              </Box>
            </Typography>
          </Box>
        </Box>

        <IconButton
          onClick={onClose}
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

      <DialogContent sx={{ px: { xs: 2.2, sm: 3 }, pt: 2, pb: 3 }}>
        {/* Segmented Control Tabs + Refresh */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.2,
            mb: 2,
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              p: 0.5,
              borderRadius: 9999,
              bgcolor: '#EFEAE1',
              border: '1px solid rgba(28, 25, 23, 0.05)',
            }}
          >
            {[
              { key: 'online', label: `Online · ${onlineStores.length}` },
              { key: 'offline', label: `Offline · ${offlineStores.length}` },
            ].map((t) => {
              const active = tab === t.key;
              return (
                <Box
                  key={t.key}
                  component="button"
                  type="button"
                  onClick={() => setTab(t.key)}
                  sx={{
                    px: 2.2,
                    py: 0.75,
                    borderRadius: 9999,
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: `'Plus Jakarta Sans', sans-serif`,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    bgcolor: active ? '#1C1917' : 'transparent',
                    color: active ? '#F6F2EB' : '#78716C',
                    transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                    '&:hover': {
                      color: active ? '#F6F2EB' : '#1C1917',
                    },
                  }}
                >
                  {t.label}
                </Box>
              );
            })}
          </Box>

          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
            onClick={() => handleRefresh(true)}
            disabled={loading}
            sx={{ px: 1.8, py: 0.65, fontSize: '0.78rem' }}
          >
            Refresh Opsi
          </Button>
        </Box>

        {/* Online Quick Filter Pills */}
        {tab === 'online' && !loading && onlineStores.length > 0 ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap', mb: 2 }}>
            {ONLINE_FILTERS.map((f) => {
              const active = onlineFilter === f.key;
              return (
                <Box
                  key={f.key}
                  component="button"
                  type="button"
                  onClick={() => setOnlineFilter(f.key)}
                  sx={{
                    px: 1.6,
                    py: 0.55,
                    borderRadius: 9999,
                    border: '1px solid',
                    borderColor: active ? '#C85A32' : 'rgba(28, 25, 23, 0.1)',
                    bgcolor: active
                      ? 'rgba(200, 90, 50, 0.11)'
                      : 'rgba(255, 255, 255, 0.6)',
                    color: active ? '#A44422' : '#57534E',
                    fontFamily: `'DM Sans', sans-serif`,
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                    '&:hover': {
                      borderColor: active ? '#C85A32' : '#1C1917',
                    },
                  }}
                >
                  {f.label}
                </Box>
              );
            })}
          </Box>
        ) : null}

        {warning ? (
          <Alert
            severity="warning"
            sx={{
              mb: 2,
              borderRadius: '16px',
              bgcolor: 'rgba(200, 90, 50, 0.08)',
              color: '#8C381B',
              border: '1px solid rgba(200, 90, 50, 0.18)',
            }}
          >
            {warning}
          </Alert>
        ) : null}

        {error ? (
          <Alert severity="error" sx={{ mb: 2, borderRadius: '16px' }}>
            {error}
          </Alert>
        ) : null}

        {loading ? (
          <StoreGridSkeleton />
        ) : tab === 'online' ? (
          /* Visual Product Recommendation Grid */
          displayedOnlineStores.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                py: 5,
                px: 2,
                borderRadius: '20px',
                bgcolor: '#F6F2EB',
                color: '#78716C',
              }}
            >
              <Typography variant="body2" fontWeight={500}>
                {onlineFilter === 'budget'
                  ? 'Belum ada opsi yang tepat di bawah budget. Coba tab "Semua" atau naikkan sedikit target budget.'
                  : 'Belum ada rekomendasi toko online. Klik "Refresh Opsi" untuk mencari ulang.'}
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 1.8,
              }}
            >
              {displayedOnlineStores.map((store, idx) => {
                const storeName = store.storeName || store.store_name || 'Online Store';
                const productTitle = store.title || `${item.name} — ${store.seller || storeName}`;
                const thumbUrl = store.thumbnail || item.image_url || FALLBACK_IMAGE;
                const displayThumb = failedImgs[thumbUrl] ? FALLBACK_IMAGE : thumbUrl;
                const badgeInfo = getBudgetBadgeInfo(store, item.estimated_price);

                return (
                  <Box
                    key={`${storeName}_${idx}`}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: '20px',
                      overflow: 'hidden',
                      bgcolor: '#FDFBF7',
                      border: '1px solid rgba(28, 25, 23, 0.08)',
                      transition:
                        'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: '0 14px 30px rgba(28, 25, 23, 0.08)',
                      },
                    }}
                  >
                    {/* Thumbnail */}
                    <Box
                      sx={{
                        position: 'relative',
                        height: 158,
                        bgcolor: '#EFEAE1',
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        component="img"
                        src={displayThumb}
                        alt={productTitle}
                        onError={() =>
                          setFailedImgs((prev) => ({ ...prev, [thumbUrl]: true }))
                        }
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />

                      {badgeInfo ? (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 10,
                            left: 10,
                            px: 1.1,
                            py: 0.38,
                            borderRadius: 9999,
                            bgcolor:
                              badgeInfo.label === 'Pas Budget'
                                ? 'rgba(77, 107, 83, 0.92)'
                                : badgeInfo.label === 'Mendekati Budget'
                                ? 'rgba(200, 90, 50, 0.92)'
                                : 'rgba(28, 25, 23, 0.65)',
                            backdropFilter: 'blur(8px)',
                            color: '#FDFBF7',
                            fontFamily: `'DM Sans', sans-serif`,
                            fontSize: '0.67rem',
                            fontWeight: 700,
                            letterSpacing: '0.01em',
                          }}
                        >
                          {badgeInfo.label}
                        </Box>
                      ) : null}

                      {store.rating ? (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 10,
                            right: 10,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.25,
                            px: 0.9,
                            py: 0.35,
                            borderRadius: 9999,
                            bgcolor: 'rgba(253, 251, 247, 0.88)',
                            backdropFilter: 'blur(8px)',
                            color: '#1C1917',
                            fontSize: '0.69rem',
                            fontWeight: 700,
                          }}
                        >
                          <StarRoundedIcon sx={{ fontSize: 13, color: '#C85A32' }} />
                          {store.rating}
                        </Box>
                      ) : null}
                    </Box>

                    {/* Details */}
                    <Box
                      sx={{
                        p: 1.8,
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        gap: 0.6,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color: '#78716C',
                          fontWeight: 600,
                          letterSpacing: '0.01em',
                        }}
                      >
                        {storeName}
                        {store.shipping ? ` · ${store.shipping}` : ''}
                      </Typography>

                      <Typography
                        sx={{
                          fontFamily: `'Plus Jakarta Sans', sans-serif`,
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          lineHeight: 1.32,
                          color: '#1C1917',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          minHeight: '2.3em',
                        }}
                      >
                        {productTitle}
                      </Typography>

                      <Box
                        sx={{
                          mt: 'auto',
                          pt: 1.2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                          borderTop: '1px solid rgba(28, 25, 23, 0.06)',
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: `'DM Sans', sans-serif`,
                            fontWeight: 700,
                            fontSize: '0.96rem',
                            color: '#1C1917',
                          }}
                        >
                          {Number(store.price) > 0
                            ? formatIDR(store.price)
                            : 'Cek harga'}
                        </Typography>

                        <Button
                          size="small"
                          variant="contained"
                          color="primary"
                          endIcon={
                            <ArrowOutwardRoundedIcon sx={{ fontSize: '14px !important' }} />
                          }
                          href={store.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{
                            px: 1.8,
                            py: 0.6,
                            fontSize: '0.76rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Lihat Toko
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )
        ) : /* Offline Stores Tab */
        offlineStores.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 5,
              px: 2,
              borderRadius: '20px',
              bgcolor: '#F6F2EB',
              color: '#78716C',
            }}
          >
            <Typography variant="body2">
              Belum ada rekomendasi gerai offline. Klik &ldquo;Refresh Opsi&rdquo; untuk mencari ulang.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.4 }}>
            {offlineStores.map((store, idx) => {
              const branchName = store.branchName || store.branch_name || 'Gerai';
              const isOpen =
                store.isOpenNow !== undefined
                  ? Boolean(store.isOpenNow)
                  : Boolean(store.is_open);
              const note =
                store.availabilityNote || store.availability || 'Cek stok langsung di gerai';
              const mapsUrl = store.mapsUrl || store.maps_url;

              return (
                <Box
                  key={`${branchName}_${idx}`}
                  sx={{
                    p: 2.2,
                    borderRadius: '20px',
                    border: '1px solid rgba(28, 25, 23, 0.08)',
                    bgcolor: '#FDFBF7',
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    gap: 1.6,
                    transition:
                      'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 10px 24px rgba(28, 25, 23, 0.06)',
                    },
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.9,
                        flexWrap: 'wrap',
                        mb: 0.5,
                      }}
                    >
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: isOpen ? '#4D6B53' : '#C85A32',
                          flexShrink: 0,
                        }}
                      />
                      <Typography
                        sx={{
                          fontFamily: `'Plus Jakarta Sans', sans-serif`,
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: '#1C1917',
                        }}
                      >
                        {branchName}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: isOpen ? '#4D6B53' : '#C85A32',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                        }}
                      >
                        {isOpen ? 'Buka' : 'Tutup'}
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{ color: '#78716C', fontSize: '0.82rem', mb: 0.65, lineHeight: 1.45 }}
                    >
                      {store.address}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{
                        color: '#4D6B53',
                        fontWeight: 600,
                        fontSize: '0.76rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.4,
                      }}
                    >
                      <LocationOnRoundedIcon sx={{ fontSize: 14 }} />
                      {note}
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    size="small"
                    endIcon={
                      <ArrowOutwardRoundedIcon sx={{ fontSize: '14px !important' }} />
                    }
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      px: 2.2,
                      py: 0.8,
                      fontSize: '0.78rem',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    Buka Maps
                  </Button>
                </Box>
              );
            })}
          </Box>
        )}

        {source ? (
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              textAlign: 'right',
              mt: 2,
              fontSize: '0.72rem',
              color: '#A8A29E',
            }}
          >
            Sumber:{' '}
            {source === 'live'
              ? 'SerpApi Live'
              : source === 'cache'
              ? 'MySQL Cache (24h)'
              : 'Curated Mock Mode'}
          </Typography>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
