import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const uploadDocuments = (formData, onProgress) =>
  api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  });

export const getDocuments = () => api.get('/documents');

export const deleteDocument = id => api.delete(`/documents/${id}`);

export const askQuestion = question => api.post('/queries/ask', { question });

export const getQueryHistory = () => api.get('/queries/history');
