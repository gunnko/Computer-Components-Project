import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { getProducts } from '../services/productService';
import {
  createProduct,
  deleteProduct,
  updateProductStock,
} from '../services/adminProductService';
import { answerQuestion, getAllQuestions } from '../services/questionService';
import {
  CATEGORY_OPTIONS,
  formatDate,
  formatPrice,
  getCategoryLabel,
} from '../utils/hardware';
import { getFriendlyErrorMessage } from '../utils/errors';

const EMPTY_FORM = {
  name: '',
  category: 'CPU',
  price: '',
  stock: '',
  description: '',
  imageUrl: '',
};

export default function Admin() {
  const { getToken } = useAuth();
  const [tab, setTab] = useState(0);

  const [products, setProducts] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const [stockDrafts, setStockDrafts] = useState({});
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [showOnlyUnanswered, setShowOnlyUnanswered] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const token = await getToken();
      const [prodList, qList] = await Promise.all([
        getProducts(),
        getAllQuestions(token),
      ]);
      setProducts(prodList);
      setQuestions(qList);

      const drafts = {};
      for (const p of prodList) {
        drafts[p.id] = String(p.stock);
      }
      setStockDrafts(drafts);
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateProduct(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSavingProduct(true);
    try {
      const token = await getToken();
      await createProduct(
        {
          name: form.name.trim(),
          category: form.category,
          price: Number(form.price),
          stock: Number(form.stock),
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim(),
        },
        token
      );
      setForm(EMPTY_FORM);
      setNotice('New product added.');
      await loadAll();
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleDeleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }
    setError('');
    setNotice('');
    try {
      const token = await getToken();
      await deleteProduct(product.id, token);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setNotice(`"${product.name}" was deleted.`);
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    }
  }

  async function handleUpdateStock(productId) {
    setError('');
    setNotice('');
    const raw = stockDrafts[productId];
    const parsed = Number(raw);
    if (raw === '' || Number.isNaN(parsed) || parsed < 0) {
      setError('Stock must be 0 or a positive number.');
      return;
    }

    try {
      const token = await getToken();
      const updated = await updateProductStock(productId, parsed, token);
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      setStockDrafts((prev) => ({ ...prev, [productId]: String(updated.stock) }));
      setNotice(`Stock for "${updated.name}" is now ${updated.stock}.`);
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    }
  }

  async function handleAnswer(questionId) {
    setError('');
    setNotice('');
    const text = (answerDrafts[questionId] || '').trim();
    if (!text) {
      setError('The answer cannot be empty.');
      return;
    }

    try {
      const token = await getToken();
      const updated = await answerQuestion(questionId, text, token);
      setQuestions((prev) => prev.map((q) => (q.id === questionId ? updated : q)));
      setAnswerDrafts((prev) => ({ ...prev, [questionId]: '' }));
      setNotice('Answer sent.');
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    }
  }

  const unansweredCount = questions.filter((q) => !q.answerText).length;
  const visibleQuestions = showOnlyUnanswered
    ? questions.filter((q) => !q.answerText)
    : questions;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Admin Panel
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {notice && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}

      <Paper variant="outlined">
        <Tabs
          variant="scrollable"
          scrollButtons="auto"
          value={tab}
          onChange={(_, val) => {
            setTab(val);
            setError('');
            setNotice('');
          }}
          sx={{ borderBottom: '1px solid #ded6c8', bgcolor: '#efe9df' }}
        >
          <Tab label={`Add / Manage Products (${products.length})`} />
          <Tab label="Update Stock" />
          <Tab label={`Answer Questions (${unansweredCount} waiting)`} />
        </Tabs>

        <Box sx={{ p: 2.5 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress size={28} />
            </Box>
          ) : (
            <>
              {/* Tab 1: add and delete products */}
              {tab === 0 && (
                <Stack spacing={3}>
                  <Box component="form" onSubmit={handleCreateProduct}>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                      Add a New Product
                    </Typography>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                        gap: 1.5,
                        mb: 1.5,
                      }}
                    >
                      <TextField
                        required
                        size="small"
                        label="Product Name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                      <TextField
                        select
                        required
                        size="small"
                        label="Category"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                      >
                        {CATEGORY_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        required
                        size="small"
                        type="number"
                        label="Price (TL)"
                        inputProps={{ step: '0.01', min: '0.01' }}
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                      />
                      <TextField
                        required
                        size="small"
                        type="number"
                        label="Initial Stock"
                        inputProps={{ min: '0' }}
                        value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      />
                    </Box>

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.5 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Specs / Description"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                      <TextField
                        size="small"
                        label="Image URL (optional)"
                        value={form.imageUrl}
                        onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                        sx={{ minWidth: { sm: 260 } }}
                      />
                    </Stack>

                    <Button type="submit" variant="contained" color="secondary" disabled={savingProduct}>
                      {savingProduct ? 'Adding...' : 'Add Product'}
                    </Button>
                  </Box>

                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead sx={{ bgcolor: '#f7f3ec' }}>
                        <TableRow>
                          <TableCell>ID</TableCell>
                          <TableCell>Product Name</TableCell>
                          <TableCell>Category</TableCell>
                          <TableCell align="right">Price</TableCell>
                          <TableCell align="center">Stock</TableCell>
                          <TableCell align="right">Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {products.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell>{p.id}</TableCell>
                            <TableCell>{p.name}</TableCell>
                            <TableCell>{getCategoryLabel(p.category)}</TableCell>
                            <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                              {formatPrice(p.price)}
                            </TableCell>
                            <TableCell align="center">{p.stock}</TableCell>
                            <TableCell align="right">
                              <Button
                                size="small"
                                color="error"
                                onClick={() => handleDeleteProduct(p)}
                              >
                                Delete
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Stack>
              )}

              {/* Tab 2: update stock */}
              {tab === 1 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f7f3ec' }}>
                      <TableRow>
                        <TableCell>ID</TableCell>
                        <TableCell>Product</TableCell>
                        <TableCell>Category</TableCell>
                        <TableCell align="center">Current Stock</TableCell>
                        <TableCell align="center">New Stock</TableCell>
                        <TableCell align="right">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {products.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>{p.id}</TableCell>
                          <TableCell>{p.name}</TableCell>
                          <TableCell>{getCategoryLabel(p.category)}</TableCell>
                          <TableCell align="center">
                            <Chip
                              size="small"
                              label={p.stock <= 0 ? 'Out of stock (0)' : p.stock}
                              color={p.stock <= 0 ? 'error' : 'default'}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <TextField
                              type="number"
                              size="small"
                              inputProps={{ min: 0 }}
                              value={stockDrafts[p.id] ?? ''}
                              onChange={(e) =>
                                setStockDrafts((prev) => ({
                                  ...prev,
                                  [p.id]: e.target.value,
                                }))
                              }
                              sx={{ width: 90 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              onClick={() => handleUpdateStock(p.id)}
                            >
                              Update
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {/* Tab 3: answer customer questions */}
              {tab === 2 && (
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant={!showOnlyUnanswered ? 'contained' : 'outlined'}
                      onClick={() => setShowOnlyUnanswered(false)}
                    >
                      All ({questions.length})
                    </Button>
                    <Button
                      size="small"
                      variant={showOnlyUnanswered ? 'contained' : 'outlined'}
                      onClick={() => setShowOnlyUnanswered(true)}
                    >
                      Waiting ({unansweredCount})
                    </Button>
                  </Stack>

                  {visibleQuestions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No questions to show here.
                    </Typography>
                  ) : (
                    visibleQuestions.map((q) => (
                      <Paper key={q.id} variant="outlined" sx={{ p: 2, bgcolor: '#faf7f2' }}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          flexWrap="wrap"
                          gap={1}
                          sx={{ mb: 1 }}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            {q.productName} — {q.userFullName}
                          </Typography>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="caption" color="text.secondary">
                              {formatDate(q.createdAt)}
                            </Typography>
                            <Chip
                              size="small"
                              label={q.answerText ? 'Answered' : 'Waiting'}
                              color={q.answerText ? 'success' : 'warning'}
                              variant="outlined"
                            />
                          </Stack>
                        </Stack>

                        <Typography variant="body2" sx={{ mb: 1.5 }}>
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
                              <strong>Answer:</strong> {q.answerText}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatDate(q.answeredAt)}
                            </Typography>
                          </Box>
                        ) : (
                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                            <TextField
                              fullWidth
                              size="small"
                              placeholder="Write your answer..."
                              value={answerDrafts[q.id] || ''}
                              onChange={(e) =>
                                setAnswerDrafts((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                            />
                            <Button
                              variant="contained"
                              color="secondary"
                              size="small"
                              onClick={() => handleAnswer(q.id)}
                              sx={{ minWidth: 110 }}
                            >
                              Reply
                            </Button>
                          </Stack>
                        )}
                      </Paper>
                    ))
                  )}
                </Stack>
              )}
            </>
          )}
        </Box>
      </Paper>
    </Container>
  );
}