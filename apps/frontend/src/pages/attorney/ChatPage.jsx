import React from 'react';
import { useParams } from 'react-router-dom';
import RcsChatRoom from '../../components/attorney/shared/RcsChatRoom';

export default function ChatPage() {
  const { clientId } = useParams();
  // Pass clientId as a prop if RcsChatRoom supports it, or use internally
  return <RcsChatRoom participantId={clientId} />;
}
