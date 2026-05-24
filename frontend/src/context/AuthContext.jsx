import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { TOKEN_KEY, USER_KEY } from '@/utils/constants';
import { loginUser, registerUser } from '@/api/authApi';

const AuthContext = createContext(null);

/**
 * AuthProvider — manages JWT auth state globally.
 * Token is stored in localStorage and attached to API requests via axios interceptor.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from localStorage on app mount
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const persistAuth = useCallback((authData) => {
    const { token: newToken, user: newUser } = authData;
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    persistAuth(data);
    return data;
  };

  const register = async (userData) => {
    const data = await registerUser(userData);
    persistAuth(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Custom hook to access auth context — must be used inside AuthProvider */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
