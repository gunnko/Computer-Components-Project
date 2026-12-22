import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useCart } from '../context/CartContext';
import { formatPrice, getCategoryLabel } from '../utils/hardware';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { addToCart, items } = useCart();
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;
  const cartEntry = items.find((i) => i.productId === product.id);
  const maxedOut = cartEntry && cartEntry.quantity >= product.stock;

  function handleAdd() {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  }

  let stockText = `${product.stock} in stock`;
  let stockColor = '#4d6b3a';
  if (outOfStock) {
    stockText = 'Out of stock';
    stockColor = '#a63a2b';
  } else if (product.stock <= 5) {
    stockText = `Only ${product.stock} left`;
    stockColor = '#a8641c';
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'box-shadow 0.15s',
        '&:hover': { boxShadow: '0 2px 10px rgba(60, 40, 20, 0.10)' },
      }}
    >
      <Box
        component={RouterLink}
        to={`/product/${product.id}`}
        sx={{ display: 'block', borderBottom: '1px solid #e6dfd2' }}
      >
        <ProductImage product={product} height={150} iconSize={48} />
      </Box>

      <Box sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
          {getCategoryLabel(product.category)}
        </Typography>

        <Typography
          component={RouterLink}
          to={`/product/${product.id}`}
          sx={{
            color: 'text.primary',
            fontWeight: 700,
            textDecoration: 'none',
            fontSize: '0.98rem',
            lineHeight: 1.3,
            mb: 0.75,
            '&:hover': { color: 'secondary.main' },
          }}
        >
          {product.name}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            fontSize: '0.82rem',
            mb: 2,
            flexGrow: 1,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.description}
        </Typography>

        <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1.5 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatPrice(product.price)}
          </Typography>
          <Typography variant="caption" fontWeight={600} sx={{ color: stockColor }}>
            {stockText}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button
            fullWidth
            size="small"
            variant="contained"
            color="secondary"
            disabled={outOfStock || maxedOut}
            onClick={handleAdd}
          >
            {outOfStock ? 'Out of stock' : maxedOut ? 'All in cart' : added ? 'Added' : 'Add to cart'}
          </Button>
          <Button
            component={RouterLink}
            to={`/product/${product.id}`}
            size="small"
            variant="outlined"
            color="primary"
            sx={{ minWidth: 76 }}
          >
            Details
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}
