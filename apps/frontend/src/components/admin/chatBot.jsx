// front_end/src/components/ChatBot.jsx
import { useState } from 'react';

export default function ChatBot({ onClose }) {
  const [msgs, setMsgs] = useState([
    { role: 'bot', content: 'Hi there! How can I help you today?' },
  ]);
  const [input, setInput] = useState('');

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    const convo = [...msgs, userMsg];
    setMsgs(convo);
    setInput('');
    try {
      const res = await fetch('/api/chat/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userMessage: input, userIsPaid: true }),
      });
      const { reply } = await res.json();
      setMsgs([...convo, { role: 'bot', content: reply }]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-80">
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-800 float-right"
        >
          ✕
        </button>
        <div className="h-64 overflow-y-auto mb-4">
          {msgs.map((m, i) => (
            <div
              key={i}
              className={`mb-2 ${m.role === 'bot' ? 'text-left' : 'text-right'}`}
            >
              <span
                className={`inline-block px-3 py-1 rounded ${
                  m.role === 'bot' ? 'bg-gray-200' : 'bg-indigo-500 text-white'
                }`}
              >
                {m.content}
              </span>
            </div>
          ))}
        </div>
        <div className="flex">
          <input
            className="flex-1 border rounded-l px-3 py-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Type your message…"
          />
          <button
            onClick={send}
            className="bg-indigo-600 text-white px-4 rounded-r hover:bg-indigo-700"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
