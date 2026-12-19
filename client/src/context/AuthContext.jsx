import { createContext, useCallback, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api.js';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        if (isMounted) setIsInitializing(false);
        return;
      }

      try {
        const currentUser = await fetchCurrentUser();
        if (isMounted) setUser(currentUser);
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsInitializing(false);
      }
    }

    hydrateSession();

    const handleUnauthorized = () => clearSession();
    window.addEventListener('vettora:unauthorized', handleUnauthorized);

    return () => {
      isMounted = false;
      window.removeEventListener('vettora:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const { token, user: loggedInUser } = await loginUser(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (details) => {
    const { token, user: registeredUser } = await registerUser(details);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(registeredUser);
    return registeredUser;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isInitializing,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
