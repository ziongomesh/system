import { useState, useEffect } from 'react';

interface Admin {
  id: number;
  nome: string;
  email: string;
  key: string;
  creditos: number;
  rank: string;
  profilePhoto?: string;
}

export function useAuth() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // First check localStorage
      const storedAdmin = localStorage.getItem('admin');
      const sessionToken = localStorage.getItem('sessionToken');
      
      if (storedAdmin && sessionToken) {
        // Verify token with server
        const response = await fetch('/api/auth/status', {
          headers: {
            'Authorization': `Bearer ${sessionToken}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setAdmin(data);
        } else {
          // Token invalid, clear storage
          localStorage.removeItem('admin');
          localStorage.removeItem('sessionToken');
          setAdmin(null);
        }
      } else {
        setAdmin(null);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const sessionToken = localStorage.getItem('sessionToken');
      if (sessionToken) {
        await fetch('/api/auth/logout', { 
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${sessionToken}`
          }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setAdmin(null);
      localStorage.removeItem('admin');
      localStorage.removeItem('sessionToken');
      window.location.reload();
    }
  };

  return {
    admin,
    user: admin, // Alias for backward compatibility
    isAuthenticated: !!admin,
    isLoading,
    logout,
    refreshAuth: checkAuthStatus
  };
}