import React from 'react';
import { Box } from '@mui/material';

/**
 * Editorial mixed-typography wordmark for pinbuy.
 * - "pin": bold lowercase Plus Jakarta Sans (#1C1917, -0.04em tracking)
 * - "buy": italic Instrument Serif (#C85A32, slightly larger to balance x-height)
 * - ".": crisp Plus Jakarta Sans period (#1C1917)
 */
export default function PinBuyLogo({
  onClick,
  size = 'md',
  sx = {},
}) {
  const pinSize = size === 'sm' ? '1.15rem' : size === 'lg' ? '2rem' : '1.48rem';
  const buySize = size === 'sm' ? '1.42rem' : size === 'lg' ? '2.48rem' : '1.84rem';

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <Box
      component="button"
      type="button"
      onClick={handleClick}
      aria-label="pinbuy. Kembali ke atas dan reset filter"
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        outline: 'none',
        userSelect: 'none',
        lineHeight: 1,
        transition: 'opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
        '&:hover': {
          opacity: 0.72,
        },
        '&:active': {
          opacity: 0.55,
        },
        ...sx,
      }}
    >
      <Box
        component="span"
        sx={{
          fontFamily: `'Plus Jakarta Sans', sans-serif`,
          fontWeight: 800,
          fontSize: pinSize,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: '#1C1917',
        }}
      >
        pin
      </Box>
      <Box
        component="span"
        sx={{
          fontFamily: `'Instrument Serif', Georgia, serif`,
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize: buySize,
          letterSpacing: '-0.01em',
          lineHeight: 0.9,
          color: '#C85A32',
          ml: '0.02em',
        }}
      >
        buy
      </Box>
      <Box
        component="span"
        sx={{
          fontFamily: `'Plus Jakarta Sans', sans-serif`,
          fontWeight: 800,
          fontSize: pinSize,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: '#1C1917',
          ml: '0.03em',
        }}
      >
        .
      </Box>
    </Box>
  );
}
