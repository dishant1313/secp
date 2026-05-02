import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('devlens_token'));
  const [loading, setLoading] = useState(true);
  // Skip useEffect-based fetchUser when login() already handled it
  const skipNextEffect = useRef(false);

  useEffect(() => {
    // If login() already set the user, skip the effect
    if (skipNextEffect.current) {
      skipNextEffect.current = false;
      return;
    }

    if (token) {
      localStorage.setItem('devlens_token', token);
      // Validate existing token on mount
      fetch('http://localhost:8000/api/v1/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('invalid token');
        })
        .then(userData => {
          setUser(userData);
          setLoading(false);
        })
        .catch(() => {
          localStorage.removeItem('devlens_token');
          setToken(null);
          setUser(null);
          setLoading(false);
        });
    } else {
      localStorage.removeItem('devlens_token');
      setUser(null);
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const login = async (email, password) => {
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const res = await fetch('http://localhost:8000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return { success: false, error: errData.detail || 'Invalid credentials' };
      }

      const data = await res.json();
      const accessToken = data.access_token;

      // Fetch user profile immediately with the new token
      const meRes = await fetch('http://localhost:8000/api/v1/auth/me', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });

      if (!meRes.ok) {
        return { success: false, error: 'Login succeeded but failed to load profile' };
      }

      const userData = await meRes.json();

      // Set everything atomically — tell useEffect to skip its next run
      skipNextEffect.current = true;
      localStorage.setItem('devlens_token', accessToken);
      setToken(accessToken);
      setUser(userData);
      setLoading(false);

      return { success: true };
    } catch (err) {
      return { success: false, error: 'Network error. Is the backend running?' };
    }
  };

  const logout = () => {
    localStorage.removeItem('devlens_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
