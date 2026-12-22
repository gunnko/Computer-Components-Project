import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/orderService';
import { formatPrice, getCategoryLabel } from '../utils/hardware';
import { getFriendlyErrorMessage } from '../utils/errors';

export default function Cart() {
  const { items, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const { firebaseUser, dbUser, getToken } = useAuth();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckout() {
    setError('');
    if (!firebaseUser || !dbUser?.id) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    setSubmitting(true);
    try {
      const token = await getToken();
      const order = await createOrder(
        {
          userId: dbUser.id,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
        token
      );
      clearCart();
      navigate('/orders', { state: { orderSuccess: order.id } });
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Your Cart
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {items.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Your cart is empty.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained" color="secondary" size="small">
            Browse products
          </Button>
        </Paper>
      ) : (
        <Stack spacing={2}>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead sx={{ bgcolor: '#efe9df' }}>
                <TableRow>
                  <TableCell><strong>Product</strong></TableCell>
                  <TableCell><strong>Category</strong></TableCell>
                  <TableCell align="right"><strong>Unit Price</strong></TableCell>
                  <TableCell align="center"><strong>Qty</strong></TableCell>
                  <TableCell align="right"><strong>Subtotal</strong></TableCell>
                  <TableCell align="right"><strong></strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.productId}>
                    <TableCell>
                      <Typography
                        component={RouterLink}
                        to={`/product/${item.productId}`}
                        variant="body2"
                        sx={{ color: '#8f3d1d', fontWeight: 600, textDecoration: 'none' }}
                      >
                        {item.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {getCategoryLabel(item.category)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatPrice(item.price)}
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                        <Button
                          size="small"
                          variant="outlined"
                          sx={{ minWidth: 28, px: 0.5 }}
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        >
                          -
                        </Button>
                        <Typography variant="body2" sx={{ minWidth: 24, textAlign: 'center' }}>
                          {item.quantity}
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          sx={{ minWidth: 28, px: 0.5 }}
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        >
                          +
                        </Button>
                      </Stack>
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                      {formatPrice(item.price * item.quantity)}
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        color="error"
                        onClick={() => removeFromCart(item.productId)}
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              spacing={2}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total
                </Typography>
                <Typography variant="h5" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatPrice(totalPrice)}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.5}>
                <Button variant="outlined" color="primary" onClick={clearCart} disabled={submitting}>
                  Clear cart
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  disabled={submitting}
                  onClick={handleCheckout}
                >
                  {submitting
                    ? 'Placing order...'
                    : firebaseUser
                      ? 'Place order'
                      : 'Log in to check out'}
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      )}
    </Container>
  );
}