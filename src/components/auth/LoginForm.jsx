import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { 
  TextField, 
  Button, 
  Box, 
  Alert,
  CircularProgress,
  Tabs,
  Tab
} from '@mui/material';
import ErrorAlert from '../ui/ErrorAlert';
import { useAuth } from '../../context/AuthContext';

const LoginForm = () => {
  const { loginWithEmail, loginWithPhone, currentUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Redirect if user is already logged in
  React.useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setError('');
  };

  const handleEmailSubmit = async ({ email, password }) => {
    try {
      setLoading(true);
      setError('');
      await loginWithEmail(email, password);
      setLoginSuccess(true);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async ({ phone, password }) => {
    try {
      setLoading(true);
      setError('');
      
      // Normalize phone number by removing all non-digit characters except leading +
      const normalizedPhone = phone.startsWith('+') 
        ? '+' + phone.slice(1).replace(/\D/g, '')
        : '+' + phone.replace(/\D/g, '');
      
      await loginWithPhone(normalizedPhone, password);
      setLoginSuccess(true);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.message || 'Login failed. Check phone number and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ mt: 3, maxWidth: 400, mx: 'auto' }}>
      {error && <ErrorAlert error={error} onClose={() => setError('')} />}

      {loginSuccess ? (
        <Box sx={{ textAlign: 'center' }}>
          <Alert severity="success" sx={{ mb: 3 }}>
            Login successful! Redirecting...
          </Alert>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Tabs value={activeTab} onChange={handleTabChange} centered sx={{ mb: 3 }}>
            <Tab label="Email Login" />
            <Tab label="Phone Login" />
          </Tabs>

          {activeTab === 0 && (
            <Box component="form" onSubmit={handleSubmit(handleEmailSubmit)}>
              <TextField
                margin="normal"
                required
                fullWidth
                label="Email"
                autoComplete="email"
                autoFocus
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register('email', { 
                  required: 'Email required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email'
                  }
                })}
              />
              
              <TextField
                margin="normal"
                required
                fullWidth
                label="Password"
                type="password"
                autoComplete="current-password"
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register('password', { 
                  required: 'Password required',
                  minLength: {
                    value: 6,
                    message: 'Minimum 6 characters'
                  }
                })}
              />
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Sign In'}
              </Button>
            </Box>
          )}

          {activeTab === 1 && (
            <Box component="form" onSubmit={handleSubmit(handlePhoneSubmit)}>
              <TextField
                margin="normal"
                required
                fullWidth
                label="Phone Number"
                placeholder="+1234567890"
                autoComplete="tel"
                autoFocus
                error={!!errors.phone}
                helperText={errors.phone?.message || "Include country code (e.g., +1 for US)"}
                {...register('phone', { 
                  required: 'Phone number required',
                  validate: {
                    validPhone: (value) => {
                      const digits = value.replace(/\D/g, '');
                      const hasPlus = value.startsWith('+');
                      return (hasPlus && digits.length >= 10) || 'Valid phone number with country code required';
                    }
                  }
                })}
              />
              
              <TextField
                margin="normal"
                required
                fullWidth
                label="Password"
                type="password"
                autoComplete="current-password"
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register('password', { 
                  required: 'Password required',
                  minLength: {
                    value: 6,
                    message: 'Minimum 6 characters'
                  }
                })}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Sign In'}
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default LoginForm;