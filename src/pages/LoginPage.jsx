import React, { useState, useEffect } from 'react'; // Added useState and useEffect
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // Combined router imports
import Alert from '@mui/material/Alert';
import { useAuth } from '../context/AuthContext';
import LoginForm from '../components/auth/LoginForm';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const [showRegistrationSuccess, setShowRegistrationSuccess] = useState(false);

  useEffect(() => {
    if (location.state?.fromRegistration) {
      setShowRegistrationSuccess(true);
      // Hide after 5 seconds
      const timer = setTimeout(() => setShowRegistrationSuccess(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [location]);

  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      await login(email, password);
      // Redirect to dashboard after successful login
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (error) {
      throw error; // This will be caught by LoginForm
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Paper elevation={3} sx={{ mt: 8, p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {showRegistrationSuccess && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Registration successful! Please log in to continue.
          </Alert>
        )}
        
        <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
          Smart Bin Login
        </Typography>
        
        <LoginForm onSubmit={handleLogin} loading={loading} />
        
        <Grid container justifyContent="flex-end" sx={{ mt: 2 }}>
          <Grid item>
            <Link to="/register" variant="body2">
              Don't have an account? Sign Up
            </Link>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default LoginPage;