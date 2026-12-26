import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import App from './App';
import './index.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1C1917',
      light: '#44403C',
      dark: '#0C0A09',
      contrastText: '#F6F2EB',
    },
    secondary: {
      main: '#C85A32',
      light: '#E07A53',
      dark: '#A44422',
      contrastText: '#FDFBF7',
    },
    success: {
      main: '#4D6B53',
      light: '#6D8C73',
      dark: '#3A523F',
    },
    background: {
      default: '#F6F2EB',
      paper: '#FDFBF7',
    },
    text: {
      primary: '#1C1917',
      secondary: '#78716C',
    },
    divider: 'rgba(28, 25, 23, 0.08)',
  },
  typography: {
    fontFamily: `'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
    h1: { fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.03em' },
    h2: { fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.03em' },
    h3: { fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.03em' },
    h4: { fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.03em' },
    h5: { fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.03em' },
    h6: { fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.025em' },
    subtitle1: { fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.015em' },
    button: {
      fontFamily: `'Plus Jakarta Sans', sans-serif`,
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
  },
  shape: {
    borderRadius: 22,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F6F2EB',
          color: '#1C1917',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 9999,
          boxShadow: 'none',
          transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          '&:hover': {
            boxShadow: 'none',
          },
          '&:active': {
            transform: 'scale(0.97)',
          },
        },
        containedPrimary: {
          backgroundColor: '#1C1917',
          color: '#F6F2EB',
          '&:hover': {
            backgroundColor: '#2E2925',
            boxShadow: '0 8px 20px rgba(28, 25, 23, 0.14)',
          },
        },
        outlined: {
          borderColor: 'rgba(28, 25, 23, 0.12)',
          backgroundColor: 'rgba(255, 255, 255, 0.58)',
          backdropFilter: 'blur(12px)',
          color: '#1C1917',
          '&:hover': {
            borderColor: 'rgba(28, 25, 23, 0.25)',
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 24,
          backgroundColor: '#FDFBF7',
          border: '1px solid rgba(28, 25, 23, 0.08)',
          boxShadow: '0 24px 64px rgba(28, 25, 23, 0.16)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: `'Plus Jakarta Sans', sans-serif`,
          fontWeight: 600,
          borderRadius: 9999,
          transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'filled',
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundColor: '#EFEAE1',
          border: '1px solid transparent',
          transition: 'all 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
          '&:before, &:after': {
            display: 'none',
          },
          '&:hover': {
            backgroundColor: '#EAE4D9',
          },
          '&.Mui-focused': {
            backgroundColor: '#FDFBF7',
            borderColor: 'rgba(200, 90, 50, 0.45)',
            boxShadow: '0 0 0 4px rgba(200, 90, 50, 0.1)',
          },
        },
        input: {
          paddingTop: 22,
          paddingBottom: 10,
          fontSize: '0.94rem',
          fontWeight: 500,
          color: '#1C1917',
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        filled: {
          color: '#78716C',
          fontWeight: 500,
          fontSize: '0.88rem',
          '&.Mui-focused': {
            color: '#C85A32',
          },
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(28, 25, 23, 0.32)',
          backdropFilter: 'blur(6px)',
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: '#EAE4D9',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          backgroundColor: '#FDFBF7',
          border: '1px solid rgba(28, 25, 23, 0.08)',
          boxShadow: '0 16px 40px rgba(28, 25, 23, 0.12)',
        },
      },
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
