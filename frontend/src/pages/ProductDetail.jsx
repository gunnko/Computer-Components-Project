import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { getProductById } from '../services/productService';
import { askQuestion, getQuestionsByProduct } from '../services/questionService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import { formatDate, formatPrice, getCategoryLabel } from '../utils/hardware';
import { getFriendlyErrorMessage } from '../utils/errors';

export default function ProductDetail() {
  const { id } = useParams();
  const { dbUser, firebaseUser, getToken } = useAuth();
  const { addToCart, items } = useCart();

  const [product, setProduct] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState('');

  const [questionText, setQuestionText] = useState('');
  const [sendingQ, setSendingQ] = useState(false);
  const [qError, setQError] = useState('');
  const [qSuccess, setQSuccess] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([getProductById(id), getQuestionsByProduct(id)])
      .then(([prodData, qData]) => {
        setProduct(prodData);
        setQuestions(qData);
      })
      .catch((err) => setError(getFriendlyErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Product not found.'}
        </Alert>
        <Button component={RouterLink} to="/" variant="outlined" size="small">
          Back to products
        </Button>
      </Container>
    );
  }

  const cartEntry = items.find((i) => i.productId === product.id);
  const remaining = Math.max(0, product.stock - (cartEntry?.quantity || 0));
  const outOfStock = product.stock <= 0;

  function handleAddToCart() {
    const safeQty = Math.max(1, Math.min(Number(qty) || 1, remaining));
    addToCart(product, safeQty);
    setAddedMsg(`Added ${safeQty} to your cart.`);
    setQty(1);
    setTimeout(() => setAddedMsg(''), 2000);
  }

  async function handleAskQuestion(e) {
    e.preventDefault();
    setQError('');
    setQSuccess('');
    const text = questionText.trim();
    if (!text) {
      setQError('Please type your question first.');
      return;
    }
    if (!dbUser?.id) {
      setQError('We could not load your account. Please log in again.');
      return;
    }

    setSendingQ(true);
    try {
      const token = await getToken();
      const created = await askQuestion(
        {
          productId: product.id,
          userId: dbUser.id,
          questionText: text,
        },
        token
      );
      setQuestions((prev) => [created, ...prev]);
      setQuestionText('');
      setQSuccess('Thanks! Your question was posted. The reply will show up here once the store answers.');
    } catch (err) {
      setQError(getFriendlyErrorMessage(err));
    } finally {
      setSendingQ(false);
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
        <RouterLink to="/" style={{ textDecoration: 'underline' }}>
          Products
        </RouterLink>{' '}
        / {getCategoryLabel(product.category)} / {product.name}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '260px 1fr' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          <Box sx={{ border: '1px solid #e6dfd2' }}>
            <ProductImage product={product} height={190} iconSize={56} />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              {product.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {product.description}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Stack direction="row" spacing={3} alignItems="baseline" sx={{ mb: 2 }}>
              <Typography variant="h5" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatPrice(product.price)}
              </Typography>
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{
                  color: outOfStock ? '#a63a2b' : product.stock <= 5 ? '#a8641c' : '#4d6b3a',
                }}
              >
                {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
              </Typography>
            </Stack>

            {cartEntry && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                You already have {cartEntry.quantity} of these in your cart.
              </Typography>
            )}

            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
              <TextField
                type="number"
                size="small"
                label="Qty"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                disabled={outOfStock || remaining === 0}
                inputProps={{ min: 1, max: Math.max(1, remaining) }}
                sx={{ width: 90 }}
              />
              <Button
                variant="contained"
                color="secondary"
                disabled={outOfStock || remaining === 0}
                onClick={handleAddToCart}
              >
                {outOfStock
                  ? 'Sold out'
                  : remaining === 0
                    ? 'All stock is in your cart'
                    : 'Add to cart'}
              </Button>
              <Button component={RouterLink} to="/cart" variant="outlined" size="small">
                Go to cart
              </Button>
            </Stack>

            {addedMsg && (
              <Alert severity="success" sx={{ mt: 2 }}>
                {addedMsg}
              </Alert>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Questions and answers */}
      <Paper variant="outlined">
        <Box sx={{ px: 2.5, py: 1.5, bgcolor: '#efe9df', borderBottom: '1px solid #ded6c8' }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Questions & Answers ({questions.length})
          </Typography>
        </Box>

        <Box sx={{ p: 2.5 }}>
          {firebaseUser ? (
            <Box component="form" onSubmit={handleAskQuestion} sx={{ mb: 3 }}>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                Ask a question about this product
              </Typography>
              {qError && (
                <Alert severity="error" sx={{ mb: 1.5 }}>
                  {qError}
                </Alert>
              )}
              {qSuccess && (
                <Alert severity="success" sx={{ mb: 1.5 }}>
                  {qSuccess}
                </Alert>
              )}
              <TextField
                fullWidth
                multiline
                rows={2}
                size="small"
                placeholder="e.g. Is this CPU compatible with a DDR4 motherboard? Does it come with a cooler?"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                sx={{ mb: 1.5 }}
              />
              <Button type="submit" variant="contained" size="small" disabled={sendingQ}>
                {sendingQ ? 'Sending...' : 'Send question'}
              </Button>
            </Box>
          ) : (
            <Alert severity="info" sx={{ mb: 3 }}>
              Please{' '}
              <RouterLink to="/login" style={{ fontWeight: 700 }}>
                log in
              </RouterLink>{' '}
              to ask a question.
            </Alert>
          )}

          <Divider sx={{ mb: 2 }} />

          {questions.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Nobody has asked about this product yet.
            </Typography>
          ) : (
            <Stack spacing={2}>
              {questions.map((q) => (
                <Paper key={q.id} variant="outlined" sx={{ p: 2, bgcolor: '#faf7f2' }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="caption" fontWeight={700}>
                      {q.userFullName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(q.createdAt)}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ mb: 1.25 }}>
                    <strong>Question:</strong> {q.questionText}
                  </Typography>
                  {q.answerText ? (
                    <Box
                      sx={{
                        pl: 1.5,
                        py: 0.75,
                        borderLeft: '3px solid #b5502b',
                        bgcolor: '#ffffff',
                      }}
                    >
                      <Typography variant="body2">
                        <strong>Store reply:</strong> {q.answerText}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(q.answeredAt)}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="caption" color="text.secondary">
                      Waiting for a reply...
                    </Typography>
                  )}
                </Paper>
              ))}
            </Stack>
          )}
        </Box>
      </Paper>
    </Container>
  );
}