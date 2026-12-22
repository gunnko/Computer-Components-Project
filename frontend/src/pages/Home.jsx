import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { getProducts } from '../services/productService';
import ProductCard from '../components/ProductCard';
import { getCategoryLabel, normalizeCategory } from '../utils/hardware';
import { getFriendlyErrorMessage } from '../utils/errors';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err) => setError(getFriendlyErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = { all: products.length };
    for (const p of products) {
      const key = normalizeCategory(p.category);
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [products]);

  const categories = useMemo(() => Object.keys(categoryCounts), [categoryCounts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('en-US');
    const list = products.filter((p) => {
      const catOk = selectedCategory === 'all' || normalizeCategory(p.category) === selectedCategory;
      const hay = `${p.name} ${p.description || ''} ${getCategoryLabel(p.category)}`.toLocaleLowerCase('en-US');
      return catOk && (!q || hay.includes(q));
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'name-asc') return [...list].sort((a, b) => a.name.localeCompare(b.name, 'en'));
    return list;
  }, [products, selectedCategory, search, sortBy]);

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Find parts for your next build
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Not sure two parts work together? Open a product and ask us.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '220px 1fr' },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        <Paper variant="outlined">
          <Box sx={{ px: 2, py: 1.25, bgcolor: '#efe9df', borderBottom: '1px solid #ded6c8' }}>
            <Typography variant="subtitle2" fontWeight={700}>
              Categories
            </Typography>
          </Box>
          <List disablePadding dense>
            {categories.map((cat, idx) => (
              <Box key={cat}>
                <ListItemButton
                  selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  sx={{
                    py: 1,
                    '&.Mui-selected': {
                      bgcolor: '#fbf0e6',
                      borderLeft: '3px solid #b5502b',
                      color: '#8f3d1d',
                    },
                    '&.Mui-selected:hover': { bgcolor: '#f6e3d2' },
                  }}
                >
                  <ListItemText
                    primary={getCategoryLabel(cat)}
                    primaryTypographyProps={{
                      variant: 'body2',
                      fontWeight: selectedCategory === cat ? 700 : 400,
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {categoryCounts[cat]}
                  </Typography>
                </ListItemButton>
                {idx < categories.length - 1 && <Divider />}
              </Box>
            ))}
          </List>
        </Paper>

        <Box>
          <Paper variant="outlined" sx={{ p: 1.5, mb: 2, bgcolor: '#ffffff' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by name or spec (e.g. RTX, AM5, DDR5)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <TextField
                select
                size="small"
                label="Sort by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                sx={{ minWidth: 170 }}
              >
                <MenuItem value="default">Featured</MenuItem>
                <MenuItem value="price-asc">Price: low to high</MenuItem>
                <MenuItem value="price-desc">Price: high to low</MenuItem>
                <MenuItem value="name-asc">Name (A-Z)</MenuItem>
              </TextField>
            </Stack>
          </Paper>

          <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1.5, px: 0.25 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              {getCategoryLabel(selectedCategory)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
            </Typography>
          </Stack>

          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress size={28} />
            </Box>
          )}

          {error && <Alert severity="error">{error}</Alert>}

          {!loading && !error && filteredProducts.length === 0 && (
            <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">No products match your search. Try a different keyword or category.</Typography>
            </Paper>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
                gap: 2,
              }}
            >
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Container>
  );
}