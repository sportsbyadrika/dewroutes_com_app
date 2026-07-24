import { createTheme } from '@mui/material/styles';

/**
 * DewRoute enterprise design system. Palette mirrors the approved marketing
 * mockup: teal-green brand, fresh-green accent, restrained neutral ink.
 */
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0f766e', dark: '#0b5d56', light: '#16a34a', contrastText: '#ffffff' },
    secondary: { main: '#16a34a', contrastText: '#ffffff' },
    success: { main: '#16a34a' },
    warning: { main: '#f59e0b' },
    error: { main: '#dc2626' },
    text: { primary: '#0d1b2a', secondary: '#33475b' },
    background: { default: '#f5f9f8', paper: '#ffffff' },
    divider: '#e6ecf2',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily:
      "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans Malayalam', sans-serif",
    h1: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' },
    h3: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 },
    h4: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 },
    h5: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 },
    h6: { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 999 } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(255,255,255,0.9)',
          color: '#0d1b2a',
          backdropFilter: 'blur(12px)',
          boxShadow: 'none',
          borderBottom: '1px solid #e6ecf2',
        },
      },
    },
  },
});
