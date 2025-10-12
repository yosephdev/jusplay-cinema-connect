import { useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  access_token: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in by verifying stored token
    const token = localStorage.getItem('authToken');
    if (token) {
      // Verify token with backend
      fetch('http://localhost:4000/api/verify-token', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser({ ...data.user, access_token: token });
        } else {
          // Token is invalid, remove it
          localStorage.removeItem('authToken');
        }
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem('authToken');
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('authToken', data.token);
      setUser({ ...data.user, access_token: data.token });
      return { success: true };
    } else {
      return { success: false, error: data.error };
    }
  };

  const register = async (email: string, password: string) => {
    const response = await fetch('http://localhost:4000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('authToken', data.token);
      setUser({ ...data.user, access_token: data.token });
      return { success: true };
    } else {
      return { success: false, error: data.error };
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
  };

  return { user, loading, login, register, logout };
} 