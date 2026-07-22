import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

const API_URL = 'http://localhost:5001/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for saved credentials on load
    const storedUser = localStorage.getItem('ib_user');
    const storedToken = localStorage.getItem('ib_token');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.message || 'Login failed.');
      }

      const { accessToken, user: userData, refreshToken } = resData.data;

      setUser(userData);
      setToken(accessToken);
      
      localStorage.setItem('ib_user', JSON.stringify(userData));
      localStorage.setItem('ib_token', accessToken);
      localStorage.setItem('ib_refresh', refreshToken);

      return userData;
    } catch (error) {
      console.error('Auth Context Login Error:', error);
      throw error;
    }
  };

  const register = async (username, email, password, role) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role })
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.message || 'Registration failed.');
      }

      return resData;
    } catch (error) {
      console.error('Auth Context Register Error:', error);
      throw error;
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('ib_refresh');
    
    try {
      if (refreshToken) {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        });
      }
    } catch (error) {
      console.error('Auth Context Logout Error (API call failed):', error);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('ib_user');
      localStorage.removeItem('ib_token');
      localStorage.removeItem('ib_refresh');
    }
  };

  const authenticatedFetch = async (url, options = {}) => {
    const activeToken = localStorage.getItem('ib_token');
    
    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${activeToken || token}`
    };

    let response = await fetch(url, { ...options, headers });

    // Handle token expiration / refresh
    if (response.status === 403) {
      console.log('Access token expired. Requesting refresh...');
      const activeRefresh = localStorage.getItem('ib_refresh');
      
      if (activeRefresh) {
        try {
          const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: activeRefresh })
          });
          const refreshData = await refreshResponse.json();

          if (refreshResponse.ok && refreshData.success) {
            const newAccessToken = refreshData.data.accessToken;
            setToken(newAccessToken);
            localStorage.setItem('ib_token', newAccessToken);

            // Retry original request with new token
            headers['Authorization'] = `Bearer ${newAccessToken}`;
            response = await fetch(url, { ...options, headers });
          } else {
            logout();
          }
        } catch (err) {
          console.error('Refresh token failed:', err);
          logout();
        }
      } else {
        logout();
      }
    }

    return response;
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    fetch: authenticatedFetch
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
