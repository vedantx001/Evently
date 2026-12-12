import api from './api';

// Fetch administrator dashboard statistics and next five upcoming events
export async function getAdminDashboard() {
  const response = await api.get('/admin/dashboard');
  return response.data;
}
