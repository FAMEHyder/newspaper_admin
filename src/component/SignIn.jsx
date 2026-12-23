import { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  Paper,
  InputAdornment,
  IconButton,
  CircularProgress,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/client.js';
import logo from '../image/bg.png';
import { useAuthStore } from '../authContext/auth.jsx';

const SignIn = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const successBanner = location.state?.registeredMessage || '';
  const redirectTo = location.state?.from?.pathname || '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Please enter both email/username and password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/user/login', {
        identifier: identifier.trim(),
        password,
      });

      if (response.status === 200 && response.data?.token) {
        login(response.data);
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Paper
        elevation={4}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Box
          component="img"
          src={logo}
          alt="Mashabrum Times Logo"
          sx={{ height: 110, objectFit: 'contain', mb: 1 }}
        />
        <Typography variant="h4" fontWeight={700} color="primary.main" sx={{ mb: 0.5 }}>
          Sign In
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Mashabrum Times Admin Dashboard
        </Typography>

        {successBanner && (
          <Alert severity="success" sx={{ width: '100%', mb: 2 }}>
            {successBanner}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleLogin} sx={{ width: '100%' }}>
          <TextField
            label="Email or Username"
            type="text"
            placeholder="admin@example.com or username"
            variant="outlined"
            fullWidth
            margin="normal"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter password"
            variant="outlined"
            fullWidth
            margin="normal"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={submitting}
            sx={{ mt: 2.5, py: 1.3 }}
          >
            {submitting ? <CircularProgress size={24} color="inherit" /> : 'Login'}
          </Button>
        </Box>

        <Button
          onClick={() => navigate('/signup')}
          sx={{ mt: 2, textTransform: 'none' }}
        >
          Don&apos;t have an account? Sign up now
        </Button>
      </Paper>
    </Container>
  );
};

export default SignIn;
