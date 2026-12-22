import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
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
import { useAuth } from '../context/AuthContext';
import { getOrdersByUser } from '../services/orderService';
import { formatDate, formatPrice, formatStatus } from '../utils/hardware';
import { getFriendlyErrorMessage } from '../utils/errors';

export default function Orders() {
  const { dbUser, getToken, loading: authLoading } = useAuth();
  const location = useLocation();
  const orderSuccess = location.state?.orderSuccess;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!dbUser?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getToken()
      .then((token) => getOrdersByUser(dbUser.id, token))
      .then((data) => setOrders(data))
      .catch((err) => setError(getFriendlyErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [dbUser?.id, authLoading]);

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Order History
      </Typography>

      {orderSuccess && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Thank you! Your order #{orderSuccess} has been placed.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      )}

      {!loading && !error && orders.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            You haven't placed any orders yet.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained" color="secondary" size="small">
            Start shopping
          </Button>
        </Paper>
      )}

      {!loading && !error && orders.length > 0 && (
        <Stack spacing={2.5}>
          {orders.map((order) => (
            <Paper key={order.id} variant="outlined">
              <Box
                sx={{
                  px: 2,
                  py: 1.25,
                  bgcolor: '#efe9df',
                  borderBottom: '1px solid #ded6c8',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography variant="subtitle2" fontWeight={700}>
                    Order #{order.id}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(order.orderDate)}
                  </Typography>
                  <Chip label={formatStatus(order.status)} size="small" color="success" variant="outlined" />
                </Stack>
                <Typography variant="subtitle2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  Total: {formatPrice(order.totalAmount)}
                </Typography>
              </Box>

              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell align="center">Qty</TableCell>
                      <TableCell align="right">Unit Price</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items.map((item, idx) => (
                      <TableRow key={`${order.id}-${item.productId}-${idx}`}>
                        <TableCell>
                          <RouterLink
                            to={`/product/${item.productId}`}
                            style={{ color: '#8f3d1d', textDecoration: 'none' }}
                          >
                            {item.productName}
                          </RouterLink>
                        </TableCell>
                        <TableCell align="center">{item.quantity}</TableCell>
                        <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                          {formatPrice(item.priceAtPurchase)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                          {formatPrice(item.lineTotal)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
}