import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Container,
  Link,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { getFriendlyErrorMessage } from '../utils/errors';

export default function Login() {
  const { login, register, resetPassword, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [tab, setTab] = useState(0);
  const [resetMode, setResetMode] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  function openReset() {
    setResetMode(true);
    setError('');
    setInfo('');
  }

  function closeReset() {
    setResetMode(false);
    setError('');
    setInfo('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      if (resetMode) {
        await resetPassword(email.trim());
        setInfo('If an account exists for this email, a password reset link is on its way. Check your inbox (and spam folder).');
        return;
      }

      if (tab === 0) {
        await login(email.trim(), password);
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        await register(fullName.trim(), email.trim(), password);
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container maxWidth="xs" sx={{ py: 6 }}>
      <Paper variant="outlined">
        {!resetMode && (
          <Tabs
            value={tab}
            onChange={(_, val) => {
              setTab(val);
              setError('');
            }}
            variant="fullWidth"
            sx={{ borderBottom: '1px solid #ded6c8', bgcolor: '#f7f3ec' }}
          >
            <Tab label="Log in" />
            <Tab label="Sign up" />
          </Tabs>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            {resetMode ? 'Reset your password' : tab === 0 ? 'Welcome back' : 'Create an account'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {resetMode
              ? "Enter the email you signed up with and we'll send you a link to choose a new password."
              : tab === 0
                ? 'Log in to place orders and ask questions about products.'
                : 'It only takes a minute. You can start ordering right after.'}
          </Typography>

          {(error || (!resetMode && authError)) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error || authError}
            </Alert>
          )}
          {info && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {info}
            </Alert>
          )}

          <Stack spacing={2}>
            {!resetMode && tab === 1 && (
              <TextField
                fullWidth
                required
                size="small"
                label="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            )}
            <TextField
              fullWidth
              required
              size="small"
              type="email"
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {!resetMode && (
              <TextField
                fullWidth
                required
                size="small"
                type="password"
                label="Password"
                helperText={tab === 1 ? 'At least 6 characters' : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            )}

            <Button type="submit" fullWidth variant="contained" color="secondary" disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : resetMode
                  ? 'Send reset link'
                  : tab === 0
                    ? 'Log in'
                    : 'Sign up'}
            </Button>

            {!resetMode && tab === 0 && (
              <Link component="button" type="button" variant="body2" onClick={openReset} sx={{ alignSelf: 'center' }}>
                Forgot your password?
              </Link>
            )}
            {resetMode && (
              <Link component="button" type="button" variant="body2" onClick={closeReset} sx={{ alignSelf: 'center' }}>
                Back to log in
              </Link>
            )}
          </Stack>
        </Box>
      </Paper>
    </Container>
  );
}
