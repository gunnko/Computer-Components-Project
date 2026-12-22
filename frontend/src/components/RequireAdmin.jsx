import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Container, Paper } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function RequireAdmin({ children }) {
  const { firebaseUser, dbUser, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!dbUser || !isAdmin) {
    return (
      <Container maxWidth="sm" sx={{ py: 5 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            Only admin accounts can open this page.
          </Alert>
          <Button component={RouterLink} to="/" variant="outlined" size="small">
            Back to home
          </Button>
        </Paper>
      </Container>
    );
  }

  return children;
}