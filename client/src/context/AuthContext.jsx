import { useEffect, useState } from 'react';
import {
  AUTH_EXPIRED_EVENT,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../services/api';
import { loginUser } from '../services/authService';
import { AuthContext } from './authContextInstance';

const MAX_TIMEOUT_MS = 2147483647;

// Decode the JWT payload safely without external dependencies
function parseJwtPayload(token) {
  if (typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decoded = atob(padded);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

function getTokenExpiryMs(token) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') {
    return null;
  }
  return payload.exp * 1000;
}

function isValidStoredUser(user) {
  return (
    Boolean(user) &&
    typeof user === 'object' &&
    typeof user._id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    (user.role === 'user' || user.role === 'admin')
  );
}

function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

// Validate stored token and user together before restoring a session
function readValidatedSession() {
  const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
  const storedUserRaw = localStorage.getItem(USER_STORAGE_KEY);

  if (!storedToken || !storedUserRaw) {
    clearStoredSession();
    return null;
  }

  try {
    const parsedUser = JSON.parse(storedUserRaw);
    const payload = parseJwtPayload(storedToken);
    const expiryMs = getTokenExpiryMs(storedToken);

    const isMatchingClaims =
      payload &&
      payload.userId === parsedUser?._id &&
      payload.role === parsedUser?.role;

    const isUnexpired = expiryMs !== null && expiryMs > Date.now();

    if (!isValidStoredUser(parsedUser) || !isMatchingClaims || !isUnexpired) {
      clearStoredSession();
      return null;
    }

    return {
      token: storedToken,
      user: parsedUser,
    };
  } catch {
    clearStoredSession();
    return null;
  }
}

export function AuthProvider({ children }) {
  // Restore and validate persisted session once during initial state setup
  const [session, setSession] = useState(() => readValidatedSession());
  const isLoading = false;

  const user = session?.user || null;
  const token = session?.token || null;

  const logout = () => {
    clearStoredSession();
    setSession(null);
  };

  // Sync authentication state with 401 unauthorized events and other browser tabs
  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredSession();
      setSession(null);
    };

    const handleStorageChange = (event) => {
      if (event.key === TOKEN_STORAGE_KEY || event.key === USER_STORAGE_KEY) {
        setSession(readValidatedSession());
      }
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleUnauthorized);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleUnauthorized);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Automatically clear session when the JWT reaches its expiration time
  useEffect(() => {
    if (!token) return undefined;

    const expiryMs = getTokenExpiryMs(token);
    const remainingMs = expiryMs ? Math.max(0, expiryMs - Date.now()) : 0;
    const timeoutDelay = Math.min(remainingMs, MAX_TIMEOUT_MS);

    const timerId = window.setTimeout(() => {
      if (!expiryMs || Date.now() >= expiryMs) {
        clearStoredSession();
        setSession(null);
      }
    }, timeoutDelay);

    return () => window.clearTimeout(timerId);
  }, [token]);

  // Authenticate with the backend and persist token + non-sensitive user profile
  const login = async (credentials) => {
    const data = await loginUser(credentials);
    const expiryMs = getTokenExpiryMs(data?.token);

    if (!data?.token || !isValidStoredUser(data?.user) || !expiryMs || expiryMs <= Date.now()) {
      clearStoredSession();
      throw new Error('Received an invalid authentication response from the server.');
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
    setSession({ token: data.token, user: data.user });

    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
