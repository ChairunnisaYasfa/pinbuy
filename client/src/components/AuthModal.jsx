import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Alert,
  CircularProgress,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import PinBuyLogo from './PinBuyLogo';

export default function AuthModal({
  open,
  onClose,
  onLogin,
  onRegister,
  authLoading,
  guestCount = 0,
}) {
  const [mode, setMode] = useState(0); // 0 = Login, 1 = Register
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setPassword('');
  }, [open, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (mode === 0) {
        await onLogin({ email, password });
      } else {
        await onRegister({ name, email, password });
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Autentikasi gagal. Periksa kembali data kamu.');
    }
  };

  return (
    <Dialog open={open} onClose={authLoading ? undefined : onClose} maxWidth="xs" fullWidth>
      <Box sx={{ position: 'relative', pt: 3.5, px: 3.5, pb: 1, textAlign: 'center' }}>
        <IconButton
          onClick={onClose}
          disabled={authLoading}
          size="small"
          sx={{
            position: 'absolute',
            right: 14,
            top: 14,
            color: '#78716C',
            bgcolor: '#EFEAE1',
            '&:hover': { bgcolor: '#E5DFD3', color: '#1C1917' },
          }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>

        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
          <PinBuyLogo size="lg" onClick={() => {}} />
        </Box>
        <Typography
          sx={{
            fontFamily: `'Instrument Serif', Georgia, serif`,
            fontStyle: 'italic',
            fontSize: '1.35rem',
            color: '#1C1917',
            lineHeight: 1.2,
          }}
        >
          Simpan kurasi wishlist kamu selamanya
        </Typography>
        <Typography variant="body2" sx={{ color: '#78716C', mt: 0.4, fontSize: '0.84rem' }}>
          Sinkron otomatis ke akun pribadi kamu.
        </Typography>
      </Box>

      <DialogContent sx={{ px: 3.5, pb: 3.5, pt: 1.8 }}>
        {guestCount > 0 ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1.4,
              mb: 2,
              borderRadius: '14px',
              bgcolor: 'rgba(77, 107, 83, 0.1)',
              border: '1px solid rgba(77, 107, 83, 0.16)',
              color: '#3A523F',
            }}
          >
            <SyncRoundedIcon sx={{ fontSize: 17, flexShrink: 0 }} />
            <Typography variant="caption" fontWeight={700} sx={{ lineHeight: 1.35 }}>
              {guestCount} pin Mode Tamu akan otomatis disinkronkan setelah login.
            </Typography>
          </Box>
        ) : null}

        {/* Pill Mode Switcher */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            p: 0.5,
            mb: 2.2,
            borderRadius: 9999,
            bgcolor: '#EFEAE1',
          }}
        >
          {['Login', 'Daftar Akun'].map((label, idx) => {
            const active = mode === idx;
            return (
              <Box
                key={label}
                component="button"
                type="button"
                onClick={() => setMode(idx)}
                sx={{
                  py: 0.85,
                  borderRadius: 9999,
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: `'Plus Jakarta Sans', sans-serif`,
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  bgcolor: active ? '#1C1917' : 'transparent',
                  color: active ? '#F6F2EB' : '#78716C',
                  transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {label}
              </Box>
            );
          })}
        </Box>

        {error ? (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: '14px',
              bgcolor: 'rgba(200, 90, 50, 0.1)',
              color: '#8C381B',
            }}
          >
            {error}
          </Alert>
        ) : null}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}
        >
          {mode === 1 ? (
            <TextField
              label="Nama Lengkap"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              fullWidth
              autoComplete="name"
            />
          ) : null}

          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
            autoComplete="email"
          />

          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
            helperText={mode === 1 ? 'Minimal 6 karakter' : ''}
            autoComplete={mode === 0 ? 'current-password' : 'new-password'}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            fullWidth
            disabled={authLoading}
            sx={{ mt: 0.8, py: 1.15, fontSize: '0.9rem' }}
          >
            {authLoading ? (
              <CircularProgress size={22} color="inherit" />
            ) : mode === 0 ? (
              'Login & Sinkronkan'
            ) : (
              'Daftar & Simpan Pin'
            )}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
