import { createContext } from 'react';

// Separated from AuthProvider component to keep Fast Refresh clean
export const AuthContext = createContext(null);
