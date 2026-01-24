// src/services/documentService.js
import axios from 'axios';

const API_BASE = (process.env.REACT_APP_API_URL || '').replace(/\/+$/, '');

// 1) Fetch all documents metadata
export async function listDocuments() {
  // GET /api/v1/documents
  const { data } = await axios.get(`${API_BASE}/documents`);
  // data *is* the array your route returned
  return Array.isArray(data) ? data : [];
}

// 2) Get a signed URL for viewing a PDF
export async function getDocumentSignedUrl(id) {
  // GET /api/v1/documents/:id/view
  const { data } = await axios.get(`${API_BASE}/documents/${id}/view`);
  return data.url;
}

// 3) Upload a new PDF file
export async function uploadDocument(file, extra = {}) {
  const form = new FormData();
  form.append('file', file);
  Object.entries(extra).forEach(([k, v]) => form.append(k, v));

  // POST /api/v1/documents/upload
  const { data } = await axios.post(`${API_BASE}/documents/upload`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.document;
}
