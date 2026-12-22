import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import MemoryIcon from '@mui/icons-material/Memory';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { dbUser, firebaseUser, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const displayName = dbUser?.fullName || firebaseUser?.email || '';

  return (
    <AppBar position="sticky" color="primary" elevation={0} sx={{ borderBottom: '3px solid #3d5a99' }}>
      <Container maxWidth="lg" disableGutters>
        <Toolbar
          sx={{
            minHeight: 56,
            px: { xs: 2, md: 0 },
            py: { xs: 0.5, sm: 0 },
            gap: 1,
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
          }}
        >
          <Box
            component={RouterLink}
            to="/"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#ffffff', textDecoration: 'none', mr: 3 }}
          >
            <MemoryIcon sx={{ color: '#9db7e8' }} />
            <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.2px' }}>
              Computer Components
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={0.5}
            sx={{ flexGrow: 1, order: { xs: 3, sm: 0 }, width: { xs: '100%', sm: 'auto' } }}
          >
            <Button component={RouterLink} to="/" color="inherit" size="small">
              Products
            </Button>
            {firebaseUser && (
              <Button component={RouterLink} to="/orders" color="inherit" size="small">
                My orders
              </Button>
            )}
            {isAdmin && (
              <Button component={RouterLink} to="/admin" size="small" sx={{ color: '#a9c1f0' }}>
                Admin panel
              </Button>
            )}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              component={RouterLink}
              to="/cart"
              color="inherit"
              size="small"
              variant="outlined"
              sx={{ borderColor: 'rgba(255,255,255,0.3)' }}
            >
              Cart ({totalCount})
            </Button>

            {firebaseUser ? (
              <>
                <Typography
                  variant="body2"
                  sx={{ color: '#cdd5e6', display: { xs: 'none', sm: 'block' }, pl: 1 }}
                >
                  {displayName}
                </Typography>
                <Button color="inherit" size="small" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <Button component={RouterLink} to="/login" variant="contained" color="secondary" size="small">
                Log in
              </Button>
            )}
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
