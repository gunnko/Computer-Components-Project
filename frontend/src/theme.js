import { createTheme } from '@mui/material';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1b2a4a', contrastText: '#ffffff' },
    secondary: { main: '#b5502b', contrastText: '#ffffff' },
    background: { default: '#f6f2ea', paper: '#ffffff' },
    divider: '#ded6c8',
    text: { primary: '#2b2622', secondary: '#6b635a' },
  },
  typography: {
    fontFamily: '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { defaultProps: { elevation: 0 } },
  },
});
