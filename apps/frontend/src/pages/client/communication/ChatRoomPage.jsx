import React, { useEffect, useRef, useState } from 'react';
import {
  FiClock,
  FiInfo,
  FiPaperclip,
  FiPhone,
  FiSend,
  FiX,
} from 'react-icons/fi';
import { useNavigate, useParams } from 'react-router-dom';
import { useUserProfile } from '../../../context/client/UserProfileContext';
import { useSocket } from '../../../context/SocketContext';
import '../../../styles/pages/chatroom.css';

const ChatRoom = (props) => {
  const { lawyerId: propLawyerId, onClose } = props;
  const { lawyerId: paramLawyerId } = useParams();
  const lawyerId = propLawyerId || paramLawyerId;
  const { userProfile } = useUserProfile();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [lawyer, setLawyer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const [threadId, setThreadId] = useState(null);

  const { socket, isConnected } = useSocket();

  console.log('CLIENT CHAT DEBUG:', {
    userProfileId: userProfile?._id,
    lawyerId: lawyerId,
    isConnected: isConnected,
    threadId: threadId,
  });

  // Get or create thread and join
  useEffect(() => {
    const getOrCreateThread = async () => {
      if (!userProfile?._id || !lawyerId) {
        console.log('CLIENT: Missing userProfile._id or lawyerId');
        return;
      }

      console.log('CLIENT: Requesting thread with participantIds:', [
        userProfile._id,
        lawyerId,
      ]);
      try {
        const res = await fetch('http://localhost:5001/api/v1/chat/threads', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            participantIds: [userProfile._id, lawyerId],
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log('CLIENT: Received thread:', data);
        setThreadId(data._id);

        // Join the thread room via socket
        if (isConnected && data._id) {
          console.log('CLIENT: Emitting join-thread for', data._id);
          socket.emit('join-thread', { threadId: data._id });
        }
      } catch (err) {
        console.error('CLIENT: Failed to get or create thread:', err);
      }
    };

    // Only run if we don't already have a threadId
    if (!threadId) {
      getOrCreateThread();
    }
  }, [userProfile?._id, lawyerId, isConnected, threadId]);

  // Socket event listeners
  useEffect(() => {
    if (!isConnected || !threadId) return;

    console.log('CLIENT: Setting up socket listeners for thread:', threadId);

    // Listen for message history
    const handleHistory = (msgs) => {
      console.log('CLIENT: Received message history:', msgs);
      setMessages(msgs);
    };
    socket.on('thread:history', handleHistory);

    // Listen for new messages
    const handleReceive = (msg) => {
      console.log('CLIENT: Received new message:', msg);
      console.log('CLIENT: Current userProfile._id:', userProfile._id);
      console.log('CLIENT: Message sender_id:', msg.sender_id);
      console.log(
        'CLIENT: Is this my message?',
        msg.sender_id === userProfile._id
      );

      // Prevent duplicate messages by checking if message already exists
      setMessages((prev) => {
        const messageExists = prev.some(
          (existingMsg) =>
            existingMsg._id === msg._id ||
            (existingMsg.message_text === msg.message_text &&
              existingMsg.sent_at === msg.sent_at &&
              existingMsg.sender_id === msg.sender_id)
        );

        if (messageExists) {
          console.log('CLIENT: Message already exists, skipping duplicate');
          return prev;
        }

        console.log('CLIENT: Adding new message to state');
        return [...prev, msg];
      });
    };
    socket.on('message:receive', handleReceive);

    // Listen for typing indicators
    const handleTyping = ({ userId }) => {
      console.log('CLIENT: User typing:', userId);
      // You can add typing indicator logic here
    };
    socket.on('user:typing', handleTyping);

    // Clean up listeners
    return () => {
      console.log('CLIENT: Cleaning up socket listeners');
      socket.off('thread:history', handleHistory);
      socket.off('message:receive', handleReceive);
      socket.off('user:typing', handleTyping);
    };
  }, [isConnected, threadId, userProfile._id]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Fetch real lawyer info
  useEffect(() => {
    const fetchLawyerInfo = async () => {
      if (!lawyerId) return;

      try {
        console.log('CLIENT: Fetching lawyer info for ID:', lawyerId);
        const response = await fetch(
          `http://localhost:5001/api/v1/users/${lawyerId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        if (response.ok) {
          const lawyerData = await response.json();
          console.log('CLIENT: Received lawyer data:', lawyerData);

          setLawyer({
            id: lawyerData._id,
            name:
              lawyerData.firstName && lawyerData.lastName
                ? `${lawyerData.firstName} ${lawyerData.lastName}`
                : lawyerData.name || 'Attorney',
            title: lawyerData.firmName
              ? `Attorney at ${lawyerData.firmName}`
              : 'Attorney',
            specialty:
              lawyerData.specialties && lawyerData.specialties.length > 0
                ? lawyerData.specialties.join(', ')
                : lawyerData.practiceArea || 'General Law',
            avatar:
              lawyerData.avatar ||
              lawyerData.profilePicture ||
              '/assets/images/default-avatar.png',
            bio:
              lawyerData.bio ||
              lawyerData.description ||
              `${lawyerData.yearsOfExperience || 'Experienced'} attorney${lawyerData.firmName ? ` at ${lawyerData.firmName}` : ''}`,
            online: true, // You can implement real online status later
            lastActive: new Date().toISOString(),
            firmName: lawyerData.firmName,
            contactPhone: lawyerData.contact_phone,
            cityState: lawyerData.cityState,
            yearsOfExperience: lawyerData.yearsOfExperience,
          });
        } else {
          console.error(
            'CLIENT: Failed to fetch lawyer info:',
            response.status
          );
          // Fallback to default info
          setLawyer({
            id: lawyerId,
            name: 'Attorney',
            title: 'Legal Professional',
            specialty: 'General Law',
            avatar: '/assets/images/default-avatar.png',
            bio: 'Attorney information unavailable',
            online: true,
            lastActive: new Date().toISOString(),
          });
        }
      } catch (error) {
        console.error('CLIENT: Error fetching lawyer info:', error);
        // Fallback to default info
        setLawyer({
          id: lawyerId,
          name: 'Attorney',
          title: 'Legal Professional',
          specialty: 'General Law',
          avatar: '/assets/images/default-avatar.png',
          bio: 'Attorney information unavailable',
          online: true,
          lastActive: new Date().toISOString(),
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchLawyerInfo();
  }, [lawyerId]);

  // Trigger hidden file input
  const triggerFileUpload = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Replace with your API logic
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();

      const messageData = {
        threadId,
        messageText: result.fileUrl,
        messageType: 'file',
        fileUrl: result.fileUrl,
      };

      console.log('CLIENT: Sending file message:', messageData);
      socket.emit('message:send', messageData);

      // Don't add to messages here - let the socket event handle it
      // This prevents duplicate messages
    } catch (err) {
      console.error('Upload error:', err);
    }
  };

  const initiateVoiceCall = () => {
    setActiveTab('voice');
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    console.log('CLIENT: handleSendMessage, threadId:', threadId);
    if (!inputMessage.trim() || !threadId) return;

    const messageData = {
      threadId,
      messageText: inputMessage,
      messageType: 'text',
    };

    if (isConnected) {
      console.log('CLIENT: Emitting message:send', messageData);
      socket.emit('message:send', messageData);
    }

    // Don't add to messages here - let the socket event handle it
    // This prevents duplicate messages
    setInputMessage('');
  };

  if (isLoading) {
    return (
      <div className="chat-loading">
        <div className="spinner-large"></div>
        <p>Loading conversation...</p>
      </div>
    );
  }

  return (
    <div className="modern-chat-container">
      {/* Header */}
      <div className="chat-header">
        <div className="lawyer-info-header">
          <div className="lawyer-avatar-header">
            <img
              src={lawyer?.avatar || '/assets/images/default-avatar.png'}
              alt={lawyer?.name}
            />
            <span
              className={`status-dot ${lawyer?.online ? 'online' : 'offline'}`}
            ></span>
          </div>
          <div className="lawyer-details">
            <h3 className="lawyer-name">{lawyer?.name}</h3>
            <p className="lawyer-title">
              {lawyer?.firmName ? `${lawyer.firmName} • ` : ''}
              {lawyer?.specialty}
              {lawyer?.yearsOfExperience
                ? ` • ${lawyer.yearsOfExperience} years`
                : ''}
            </p>
          </div>
        </div>
        <div className="header-actions">
          <button
            className="action-btn"
            onClick={initiateVoiceCall}
            title="Voice Call"
          >
            <FiPhone />
          </button>
          <button
            className="action-btn"
            onClick={() => setActiveTab('info')}
            title="Information"
          >
            <FiInfo />
          </button>
          <button className="close-btn" onClick={onClose} title="Close">
            <FiX />
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-main-area">
        {activeTab === 'chat' && (
          <>
            {/* Messages Container */}
            <div className="messages-container">
              {messages.length === 0 ? (
                <div className="empty-chat">
                  <div className="empty-chat-icon">💬</div>
                  <h3>Start a conversation</h3>
                  <p>Send a message to begin chatting with {lawyer?.name}</p>
                </div>
              ) : (
                messages.map((msg, index) => {
                  // Fix: Properly identify if this is the client's message
                  // Client messages have sender_id matching userProfile._id
                  // Attorney messages have sender_id matching lawyerId
                  const isMyMessage = msg.sender_id === userProfile._id;
                  const isFileMessage = msg.message_type === 'file';

                  return (
                    <div
                      key={index}
                      className={`message-wrapper ${isMyMessage ? 'my-message' : 'other-message'}`}
                    >
                      <div
                        className={`message-bubble ${isMyMessage ? 'sent' : 'received'}`}
                      >
                        {isFileMessage ? (
                          <div className="file-message">
                            <div className="file-icon">📎</div>
                            <div className="file-info">
                              <div className="file-name">Document</div>
                              <div className="file-size">Click to view</div>
                            </div>
                          </div>
                        ) : (
                          <div className="message-content">
                            {msg.message_text}
                          </div>
                        )}
                        <div className="message-time">
                          {formatTime(msg.sent_at)}
                          {isMyMessage && (
                            <span className="message-status">✓</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="message-input-container">
              <form className="message-form" onSubmit={handleSendMessage}>
                <button
                  type="button"
                  className="attachment-btn"
                  onClick={triggerFileUpload}
                  title="Attach file"
                >
                  <FiPaperclip />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="message-input"
                  />
                </div>
                <button
                  type="submit"
                  className="send-btn"
                  disabled={!inputMessage.trim()}
                  title="Send message"
                >
                  <FiSend />
                </button>
              </form>
            </div>
          </>
        )}

        {activeTab === 'voice' && (
          <div className="voice-call-container">
            <div className="voice-call-content">
              <div className="call-avatar">
                <img
                  src={lawyer?.avatar || '/assets/images/default-avatar.png'}
                  alt={lawyer?.name}
                />
              </div>
              <h3>{lawyer?.name}</h3>
              <p className="call-status">Voice Call</p>
              <p className="call-timer">00:00</p>
              <div className="call-controls">
                <button className="control-btn mute">Mute</button>
                <button className="control-btn speaker">Speaker</button>
                <button
                  className="control-btn end-call"
                  onClick={() => setActiveTab('chat')}
                >
                  End Call
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'info' && (
          <div className="info-container">
            <div className="info-header">
              <h3>Lawyer Information</h3>
            </div>
            <div className="info-content">
              <div className="info-item">
                <label>Name:</label>
                <span>{lawyer?.name}</span>
              </div>
              <div className="info-item">
                <label>Firm:</label>
                <span>{lawyer?.firmName || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <label>Specialties:</label>
                <span>{lawyer?.specialty}</span>
              </div>
              <div className="info-item">
                <label>Experience:</label>
                <span>
                  {lawyer?.yearsOfExperience
                    ? `${lawyer.yearsOfExperience} years`
                    : 'Not specified'}
                </span>
              </div>
              <div className="info-item">
                <label>Location:</label>
                <span>{lawyer?.cityState || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <label>Contact:</label>
                <span>{lawyer?.contactPhone || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <label>Status:</label>
                <span
                  className={`status ${lawyer?.online ? 'online' : 'offline'}`}
                >
                  {lawyer?.online ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
            <div className="upcoming-appointments">
              <h4>Upcoming Appointments</h4>
              <div className="appointment-item">
                <div className="appointment-icon">
                  <FiClock />
                </div>
                <div className="appointment-details">
                  <p className="appointment-date">May 15, 2025</p>
                  <p className="appointment-time">10:00 AM - 11:00 AM</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatRoom;
