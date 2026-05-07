import client from './client';

export const adminApi = {
  getStatus: () => client.get('/admin/status').then((r) => r.data),
  getHealth: () => client.get('/health').then((r) => r.data),
};
