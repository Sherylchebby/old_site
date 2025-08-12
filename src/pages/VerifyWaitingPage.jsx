import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, Typography, CircularProgress, Button, Alert } from '@mui/material';
import { useAuth } from '../context/AuthContext';

const VerifyWaitingPage = () => {
  const { currentUser, loading, verificationPending } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [showResend, setShowResend] = useState(false);

  useEffect(() => {
  const checkForTempId = () => {
    const params = new URLSearchParams(window.location.search);
    const tempId = params.get('tempId');
    
    if (tempId) {
      navigate(`/complete-registration?tempId=${tempId}`, { 
        replace: true,
        state: { email: location.state?.email }
      });
    }
  };

  checkForTempId();
}, [navigate, location]);

  useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const tempId = urlParams.get('tempId');
  
  if (tempId) {
    navigate(`/complete-registration?tempId=${tempId}`, { replace: true });
  }
}, [navigate]);

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location]);

  useEffect(() => {
    if (currentUser?.emailVerified) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => {
        const newTime = prev + 1;
        if (newTime >= 30) setShowResend(true);
        return newTime;
      });
      
      // Check verification status periodically
      if (currentUser && !currentUser.emailVerified) {
        currentUser.reload().then(() => {
          if (currentUser.emailVerified) {
            navigate('/dashboard');
          }
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [currentUser, navigate]);

  const handleResend = async () => {
    try {
      await currentUser.sendEmailVerification();
      setShowResend(false);
      setTimeElapsed(0);
    } catch (error) {
      console.error("Error resending verification:", error);
    }
  };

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
      <Typography variant="h4" gutterBottom>
        Verify Your Email
      </Typography>
      
      <CircularProgress size={60} sx={{ my: 4 }} />
      
      <Typography variant="body1" sx={{ mb: 2, maxWidth: 500 }}>
        We've sent a verification email to <strong>{email}</strong>.
        Please check your inbox and click the verification link to continue.
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Haven't received the email? Check your spam folder.
      </Typography>
      
      {showResend && (
        <Button 
          variant="outlined" 
          onClick={handleResend}
          disabled={loading}
        >
          Resend Verification Email
        </Button>
      )}
    </Box>
  );
};

export default VerifyWaitingPage;