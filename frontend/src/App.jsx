import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Box, Container, CssBaseline, ThemeProvider, Typography } from '@mui/material';
import { theme } from './theme';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import RequireAuth from './components/RequireAuth';
import RequireAdmin from './components/RequireAdmin';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
              <Header />

              <Box component="main" sx={{ flexGrow: 1 }}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/login" element={<Login />} />
                  <Route
                    path="/orders"
                    element={
                      <RequireAuth>
                        <Orders />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <RequireAdmin>
                        <Admin />
                      </RequireAdmin>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Box>

              <Box
                component="footer"
                sx={{
                  mt: 5,
                  py: 2.5,
                  borderTop: '1px solid #ded6c8',
                  bgcolor: '#efe9df',
                }}
              >
                <Container maxWidth="lg">
                  <Typography variant="caption" color="text.secondary">
                    Computer Components · Course project for Web Design and Programming, 2026
                  </Typography>
                </Container>
              </Box>
            </Box>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}