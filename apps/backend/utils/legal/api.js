import api from './axios'; // use the unified axios

export async function uploadDocument(file, extra = {}) {
  const form = new FormData();
  form.append('file', file);
  Object.entries(extra).forEach(([k, v]) => form.append(k, v));

  const res = await api.post('/document/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return res.data.document;
}
