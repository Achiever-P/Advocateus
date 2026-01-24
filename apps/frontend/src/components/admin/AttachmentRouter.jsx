// components/AttachmentRouter.jsx
import { useEffect, useState } from 'react';
import { useSocket } from '../../context/SocketContext';

export default function AttachmentRouter() {
  const [pending, setPending] = useState(null);
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (!isConnected) return;
    const handlePending = (data) => setPending(data);
    socket.on('attachment:pending', handlePending);
    return () => socket.off('attachment:pending', handlePending);
  }, [isConnected, socket]);

  if (!pending) return null;

  return (
    <FolderPickerModal attachment={pending} onClose={() => setPending(null)} />
  );
}
