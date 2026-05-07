import client from './client';

export const documentsApi = {
  list: (params) => client.get('/documents', { params }).then((r) => r.data),
  get:  (id)    => client.get(`/documents/${id}`).then((r) => r.data),

  upload: (file, onProgress) => {
    const form = new FormData();
    form.append('file', file);
    return client.post('/documents/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) =>
        onProgress && onProgress(Math.round((e.loaded * 100) / (e.total || 1))),
    }).then((r) => r.data);
  },

  reprocess: (id) => client.post(`/documents/${id}/reprocess`).then((r) => r.data),
  archive:   (id) => client.patch(`/documents/${id}/archive`).then((r) => r.data),
  delete:    (id) => client.delete(`/documents/${id}`).then((r) => r.data),
};
