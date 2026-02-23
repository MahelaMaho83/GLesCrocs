import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ClientProtectedRoute({ children }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const clientUser = localStorage.getItem('clientUser');
      
      if (clientUser) {
        try {
          JSON.parse(clientUser); // Vérifier que c'est du JSON valide
          setIsAuthenticated(true);
        } catch (e) {
          localStorage.removeItem('clientUser');
          setIsAuthenticated(false);
          navigate('/client/auth');
        }
      } else {
        setIsAuthenticated(false);
        navigate('/client/auth');
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, [navigate]);

  if (isLoading) {
    return <div style={{ padding: '20px' }}>Vérification...</div>;
  }

  return isAuthenticated ? children : null;
}

export default ClientProtectedRoute;
