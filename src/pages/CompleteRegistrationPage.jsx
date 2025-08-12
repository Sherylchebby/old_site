import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography, Alert, Button } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase/config';

const CompleteRegistrationPage = () => {
  const [searchParams] = useSearchParams();
  const { completeRegistration } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState({
    loading: true,
    error: null,
    success: false
  });

  useEffect(() => {
    const finalizeRegistration = async () => {
      try {
        setStatus({ loading: true, error: null, success: false });
        
        const tempId = searchParams.get('tempId');
        if (!tempId) throw new Error('Invalid registration link');

        // Verify user authentication and email verification
        if (!auth.currentUser) throw new Error('Authentication required');
        await auth.currentUser.reload();
        if (!auth.currentUser.emailVerified) {
          throw new Error('Please verify your email first');
        }

        // Execute the completion process
        await completeRegistration(tempId);
        
        setStatus({ loading: false, error: null, success: true });
        
        // Redirect after showing success message
        setTimeout(() => navigate('/dashboard', { replace: true }), 2000);
        
      } catch (error) {
        console.error('Registration error:', error);
        setStatus({
          loading: false,
          error: error.message || 'Registration failed',
          success: false
        });
      }
    };

    finalizeRegistration();
  }, [searchParams, completeRegistration, navigate]);

  if (status.loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '70vh',
        textAlign: 'center',
        p: 3
      }}>
        <CircularProgress size={60} sx={{ my: 4 }} />
        <Typography variant="body1">
          Finalizing your account creation...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '70vh',
      textAlign: 'center',
      p: 3
    }}>
      {status.error ? (
        <>
          <Typography variant="h5" gutterBottom color="error">
            Account Creation Issue
          </Typography>
          <Alert severity="error" sx={{ mb: 3, maxWidth: 500 }}>
            {status.error}
          </Alert>
          <Button 
            variant="contained" 
            onClick={() => navigate('/register')}
            sx={{ minWidth: 180 }}
          >
            Back to Registration
          </Button>
        </>
      ) : status.success && (
        <>
          <Typography variant="h5" gutterBottom color="primary">
            Account Created Successfully!
          </Typography>
          <Alert severity="success" sx={{ mb: 3, maxWidth: 500 }}>
            Your account is now active. Redirecting to your dashboard...
          </Alert>
          <CircularProgress size={24} />
        </>
      )}
    </Box>
  );
};

export default CompleteRegistrationPage;