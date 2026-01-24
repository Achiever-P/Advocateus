import { StreamChat } from 'stream-chat';

const API = process.env.REACT_APP_API_URL;

let client = null;

export async function initStreamChat() {
  const res = await fetch(`${API}/stream/token`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
  });
  const { userId, token, apiKey } = await res.json();
  client = StreamChat.getInstance(apiKey);
  await client.connectUser({ id: userId }, token);
  console.log('✅ Stream Chat connected for', userId);
  return client;
}

export function getStreamClient() {
  return client;
}

export async function disconnectStreamChat() {
  if (client) await client.disconnectUser();
}
