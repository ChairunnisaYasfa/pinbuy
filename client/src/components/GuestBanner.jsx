import React from 'react';
import { Box, Typography, IconButton, Collapse } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

export default function GuestBanner({ open, onClose, onLoginClick, guestCount = 0 }) {
  return (
    <Collapse in={open}>
      <Box
        sx={{
          bgcolor: '#EFE7DC',
          borderBottom: '1px solid rgba(200, 90, 50, 0.14)',
          color: '#1C1917',
          px: { xs: 2, md: 3 },
          py: 0.85,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: { xs: 1, sm: 1.5 },
          position: 'relative',
          flexWrap: 'wrap',
        }}
      >
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: '#C85A32',
            flexShrink: 0,
          }}
        />
        <Typography
          variant="caption"
          sx={{
            fontFamily: `'DM Sans', sans-serif`,
            fontSize: { xs: '0.74rem', sm: '0.79rem' },
            fontWeight: 500,
            color: '#57534E',
            textAlign: 'center',
            lineHeight: 1.35,
            pr: { xs: 3, sm: 0 },
          }}
        >
          Mode Tamu — pin disimpan sementara di browser.
          {guestCount > 0 ? (
            <Box
              component="span"
              sx={{
                ml: 0.8,
                color: '#C85A32',
                fontWeight: 700,
              }}
            >
              ({guestCount} belum tersimpan)
            </Box>
          ) : null}
        </Typography>

        <Box
          component="button"
          type="button"
          onClick={onLoginClick}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.4,
            background: 'transparent',
            border: 'none',
            padding: '2px 6px',
            borderRadius: 9999,
            cursor: 'pointer',
            fontFamily: `'Plus Jakarta Sans', sans-serif`,
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#1C1917',
            transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
            '&:hover': {
              color: '#C85A32',
            },
          }}
        >
          Login untuk simpan permanen
          <ArrowForwardRoundedIcon sx={{ fontSize: 13 }} />
        </Box>

        <IconButton
          size="small"
          onClick={onClose}
          aria-label="Tutup banner mode tamu"
          sx={{
            color: '#78716C',
            position: 'absolute',
            right: 8,
            top: '50%',
            transform: 'translateY(-50%)',
            p: 0.4,
            '&:hover': { color: '#1C1917', bgcolor: 'rgba(28, 25, 23, 0.06)' },
          }}
        >
          <CloseRoundedIcon sx={{ fontSize: 15 }} />
        </IconButton>
      </Box>
    </Collapse>
  );
}
