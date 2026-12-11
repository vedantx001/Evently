import api from './api';

// Register a new regular user account (excludes frontend-only fields like confirmPassword)
export async function registerUser({ name, email, password }) {
  const response = await api.post('/auth/register', {
    name,
    email,
    password,
  });

  return response.data;
}

// Authenticate a user or admin and receive a JWT token and safe user profile
export async function loginUser({ email, password }) {
  const response = await api.post('/auth/login', {
    email,
    password,
  });

  return response.data;
}
