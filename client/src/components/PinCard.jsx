import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Tooltip,
} from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { formatIDR } from '../utils/formatCurrency';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

// Subtle natural aspect variation like Cosmos / Pinterest
function getImageAspectRatio(seedStr) {
  const ratios = ['4 / 5', '5 / 6', '1 / 1', '3 / 4'];
  let sum = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    sum += seedStr.charCodeAt(i);
  }
  return ratios[sum % ratios.length];
}

function getBudgetFitCount(onlineStores, budget) {
  if (!Array.isArray(onlineStores) || onlineStores.length === 0) return 0;
  const numericBudget = Number(budget) || 0;

  return onlineStores.filter((store) => {
    if (store.budgetMatch === 'under_budget') return true;
    if (store.budgetMatch === 'near_budget' || store.budgetMatch === 'over_budget') {
      return false;
    }
    if (numericBudget > 0 && Number(store.price) > 0) {
      return Number(store.price) <= numericBudget;
    }
    return false;
  }).length;
}

export default function PinCard({
  item,
  index = 0,
  onTogglePurchased,
  onEdit,
  onDelete,
  onOpenStores,
}) {
  const gallery = useMemo(() => {
    const seen = new Set();
    const list = [];
    const pushUrl = (url) => {
      const clean = (url || '').trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        list.push(clean);
      }
    };

    pushUrl(item.image_url);
    if (Array.isArray(item.online_stores)) {
      item.online_stores.forEach((s) => pushUrl(s?.thumbnail));
    }
    if (list.length === 0) {
      list.push(FALLBACK_IMAGE);
    }
    return list;
  }, [item.image_url, item.online_stores]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState({});

  useEffect(() => {
    setActiveIdx(0);
  }, [item.id, gallery.length]);

  const currentUrl = gallery[activeIdx] || gallery[0] || FALLBACK_IMAGE;
  const displaySrc = failedUrls[currentUrl] ? FALLBACK_IMAGE : currentUrl;

  const onlineStores = Array.isArray(item.online_stores) ? item.online_stores : [];
  const offlineStores = Array.isArray(item.offline_stores) ? item.offline_stores : [];
  const onlineCount = onlineStores.length;
  const offlineCount = offlineStores.length;
  const fitCount = getBudgetFitCount(onlineStores, item.estimated_price);
  const aspectRatio = getImageAspectRatio(`${item.id}_${item.name}`);

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev + 1) % gallery.length);
  };

  const priorityAccent =
    item.priority === 'High'
      ? '#C85A32'
      : item.priority === 'Low'
      ? '#A8A29E'
      : '#78716C';

  return (
    <Box
      className="pin-masonry-item"
      style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
      sx={{
        bgcolor: '#FDFBF7',
        borderRadius: '22px',
        overflow: 'hidden',
        border: '1px solid rgba(28, 25, 23, 0.08)',
        boxShadow: '0 2px 14px rgba(28, 25, 23, 0.03)',
        transition:
          'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 16px 36px rgba(28, 25, 23, 0.08)',
        },
        opacity: item.is_purchased ? 0.78 : 1,
      }}
    >
      {/* Multi-Image Preview Area */}
      <Box
        className="pin-card-media"
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio,
          overflow: 'hidden',
          bgcolor: '#EFEAE1',
          cursor: 'pointer',
        }}
        onClick={() => onOpenStores(item)}
      >
        <Box
          component="img"
          src={displaySrc}
          alt={item.name}
          className="pin-card-img"
          onError={() =>
            setFailedUrls((prev) => ({ ...prev, [currentUrl]: true }))
          }
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            filter: item.is_purchased ? 'grayscale(42%)' : 'none',
          }}
        />

        {/* Top Row: Minimal Category / Status Pill + Gallery Counter */}
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            right: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
            pointerEvents: 'none',
            zIndex: 3,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.6,
                px: 1.2,
                py: 0.45,
                borderRadius: 9999,
                bgcolor: 'rgba(253, 251, 247, 0.82)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.5)',
              }}
            >
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: item.is_purchased ? '#4D6B53' : priorityAccent,
                }}
              />
              <Typography
                sx={{
                  fontFamily: `'Plus Jakarta Sans', sans-serif`,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  letterSpacing: '0.01em',
                  color: '#1C1917',
                  lineHeight: 1,
                }}
              >
                {item.is_purchased ? 'Purchased' : item.category || 'Lainnya'}
              </Typography>
            </Box>
          </Box>

          {gallery.length > 1 ? (
            <Box
              sx={{
                px: 1,
                py: 0.35,
                borderRadius: 9999,
                bgcolor: 'rgba(28, 25, 23, 0.56)',
                backdropFilter: 'blur(10px)',
                color: '#FDFBF7',
                fontFamily: `'DM Sans', sans-serif`,
                fontSize: '0.68rem',
                fontWeight: 600,
                lineHeight: 1,
                letterSpacing: '0.02em',
              }}
            >
              {activeIdx + 1}/{gallery.length}
            </Box>
          ) : null}
        </Box>

        {/* Left / Right Carousel Arrows (revealed on hover) */}
        {gallery.length > 1 ? (
          <>
            <IconButton
              size="small"
              aria-label="Foto sebelumnya"
              onClick={handlePrev}
              className="pin-card-nav"
              sx={{
                position: 'absolute',
                left: 10,
                top: '50%',
                zIndex: 4,
                width: 30,
                height: 30,
                bgcolor: 'rgba(253, 251, 247, 0.84)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.6)',
                color: '#1C1917',
                '&:hover': {
                  bgcolor: '#FDFBF7',
                },
              }}
            >
              <ChevronLeftRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <IconButton
              size="small"
              aria-label="Foto berikutnya"
              onClick={handleNext}
              className="pin-card-nav"
              sx={{
                position: 'absolute',
                right: 10,
                top: '50%',
                zIndex: 4,
                width: 30,
                height: 30,
                bgcolor: 'rgba(253, 251, 247, 0.84)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.6)',
                color: '#1C1917',
                '&:hover': {
                  bgcolor: '#FDFBF7',
                },
              }}
            >
              <ChevronRightRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </>
        ) : null}

        {/* Minimal Hover Action Overlay (NO harsh dark veil) */}
        <Box
          className="pin-card-overlay"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, rgba(28, 25, 23, 0.28) 0%, rgba(28, 25, 23, 0) 36%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            p: 1.5,
            gap: 1,
            zIndex: 3,
            pointerEvents: 'none',
          }}
        >
          {/* Floating Glass Action Bar */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 0.75,
              pointerEvents: 'auto',
            }}
          >
            <Button
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onOpenStores(item);
              }}
              endIcon={<ArrowOutwardRoundedIcon sx={{ fontSize: '14px !important' }} />}
              sx={{
                flex: 1,
                px: 1.6,
                py: 0.7,
                borderRadius: 9999,
                bgcolor: 'rgba(253, 251, 247, 0.9)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 255, 255, 0.65)',
                color: '#1C1917',
                fontSize: '0.78rem',
                fontWeight: 700,
                '&:hover': {
                  bgcolor: '#1C1917',
                  color: '#F6F2EB',
                },
              }}
            >
              Where to Buy
            </Button>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Tooltip title={item.is_purchased ? 'Tandai belum dibeli' : 'Tandai sudah dibeli'}>
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePurchased(item);
                  }}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: item.is_purchased
                      ? '#4D6B53'
                      : 'rgba(253, 251, 247, 0.88)',
                    backdropFilter: 'blur(12px)',
                    color: item.is_purchased ? '#FDFBF7' : '#1C1917',
                    border: '1px solid rgba(255,255,255,0.6)',
                    '&:hover': {
                      bgcolor: item.is_purchased ? '#3A523F' : '#FDFBF7',
                    },
                  }}
                >
                  <CheckRoundedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>

              <Tooltip title="Edit pin">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(item);
                  }}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'rgba(253, 251, 247, 0.88)',
                    backdropFilter: 'blur(12px)',
                    color: '#1C1917',
                    border: '1px solid rgba(255,255,255,0.6)',
                    '&:hover': { bgcolor: '#FDFBF7' },
                  }}
                >
                  <EditRoundedIcon sx={{ fontSize: 15 }} />
                </IconButton>
              </Tooltip>

              <Tooltip title="Hapus pin">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item);
                  }}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'rgba(253, 251, 247, 0.88)',
                    backdropFilter: 'blur(12px)',
                    color: '#C85A32',
                    border: '1px solid rgba(255,255,255,0.6)',
                    '&:hover': { bgcolor: '#FDFBF7' },
                  }}
                >
                  <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Box>

        {/* Pagination Dots */}
        {gallery.length > 1 ? (
          <Box
            sx={{
              position: 'absolute',
              bottom: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              zIndex: 2,
              pointerEvents: 'none',
            }}
          >
            {gallery.slice(0, 6).map((_, idx) => (
              <Box
                key={idx}
                sx={{
                  width: idx === activeIdx ? 14 : 5,
                  height: 5,
                  borderRadius: 9999,
                  bgcolor:
                    idx === activeIdx
                      ? '#FDFBF7'
                      : 'rgba(253, 251, 247, 0.55)',
                  transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            ))}
          </Box>
        ) : null}
      </Box>

      {/* Card Editorial Footer */}
      <Box
        sx={{ px: 2, pt: 1.6, pb: 1.8, cursor: 'pointer' }}
        onClick={() => onOpenStores(item)}
      >
        <Typography
          variant="subtitle1"
          sx={{
            fontFamily: `'Plus Jakarta Sans', sans-serif`,
            fontWeight: 700,
            fontSize: '0.94rem',
            lineHeight: 1.32,
            letterSpacing: '-0.02em',
            color: '#1C1917',
            textDecoration: item.is_purchased ? 'line-through' : 'none',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            mb: 0.55,
          }}
        >
          {item.name}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 1,
            flexWrap: 'wrap',
            mb: 1.1,
          }}
        >
          <Typography
            sx={{
              fontFamily: `'DM Sans', sans-serif`,
              fontWeight: 700,
              fontSize: '0.95rem',
              color: item.is_purchased ? '#78716C' : '#1C1917',
              letterSpacing: '-0.01em',
            }}
          >
            {Number(item.estimated_price) > 0
              ? formatIDR(item.estimated_price)
              : 'Atur target budget'}
          </Typography>

          {fitCount > 0 && !item.is_purchased ? (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.45,
                px: 1,
                py: 0.28,
                borderRadius: 9999,
                bgcolor: 'rgba(77, 107, 83, 0.11)',
                color: '#4D6B53',
                fontFamily: `'DM Sans', sans-serif`,
                fontSize: '0.69rem',
                fontWeight: 700,
              }}
            >
              {fitCount} opsi pas budget
            </Box>
          ) : null}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pt: 1,
            borderTop: '1px solid rgba(28, 25, 23, 0.06)',
            color: '#78716C',
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontFamily: `'DM Sans', sans-serif`,
              fontSize: '0.74rem',
              fontWeight: 500,
              color: '#78716C',
            }}
          >
            {onlineCount} online · {offlineCount} offline
          </Typography>

          <Typography
            variant="caption"
            sx={{
              fontFamily: `'Plus Jakarta Sans', sans-serif`,
              fontSize: '0.72rem',
              fontWeight: 700,
              color: '#C85A32',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.25,
            }}
          >
            Lihat opsi
            <ArrowOutwardRoundedIcon sx={{ fontSize: 12 }} />
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
