import api from './axios'; // or your axios instance

export async function fetchThreads() {
  const res = await api.get('/v1/chat/threads');
  return res.data;
}
