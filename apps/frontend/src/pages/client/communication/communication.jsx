import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPhone, FaEnvelope, FaHistory, FaUserCircle } from 'react-icons/fa';
import '../styles/communication.css';

const Communication = () => {
  const navigate = useNavigate();
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('messages');
  const [calls, setCalls] = useState([]);

  useEffect(() => {
    if (selectedContact) {
      // In a real application, this would fetch call history from an API
      setCalls([
        {
          id: 1,
          type: 'audio',
          duration: '15:37',
          timestamp: '2025-05-03T14:00:00Z',
        },
      ]);
    }
  }, [selectedContact]);

  const mockContacts = [
    {
      id: 1,
      name: 'Sarah Johnson, Esq.',
      avatar: '/assets/avatar1.jpg',
      specialization: 'Family Law',
      lastMessage: "I've reviewed your case documents.",
      lastMessageTime: '2025-05-06T14:30:00Z',
      unread: 2,
      status: 'online',
    },
    {
      id: 2,
      name: 'Michael Chen, Esq.',
      avatar: '/assets/avatar2.jpg',
      specialization: 'Property Law',
      lastMessage: 'The hearing is scheduled for next Tuesday.',
      lastMessageTime: '2025-05-05T09:15:00Z',
      unread: 0,
      status: 'offline',
    },
    {
      id: 3,
      name: 'Priya Patel, Esq.',
      avatar: '/assets/avatar3.jpg',
      specialization: 'Corporate Law',
      lastMessage: "I'll send the contract draft by tomorrow.",
      lastMessageTime: '2025-05-04T16:45:00Z',
      unread: 0,
      status: 'away',
    },
  ];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMessage = {
      id: messages.length + 1,
      sender: 'client',
      content: message,
      timestamp: new Date().toISOString(),
    };

    setMessages([...messages, newMessage]);
    setMessage('');
  };

  const initiateCall = (type) => {
    if (type === 'audio') {
      navigate(`/audio-call/${selectedContact.id}`);
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="communication-page">
      <div className="contacts-sidebar">
        <div className="contacts-header">
          <h2>Contacts</h2>
        </div>
        <div className="contacts-list">
          {mockContacts.map((contact) => (
            <div
              key={contact.id}
              className={`contact-item ${selectedContact?.id === contact.id ? 'active' : ''}`}
              onClick={() => setSelectedContact(contact)}
            >
              <div className="contact-avatar">
                <img src={contact.avatar} alt={contact.name} />
                <span className={`status-indicator ${contact.status}`}></span>
              </div>
              <div className="contact-info">
                <h3>{contact.name}</h3>
                <p className="specialization">{contact.specialization}</p>
                <p className="last-message">{contact.lastMessage}</p>
              </div>
              {contact.unread > 0 && (
                <span className="unread-badge">{contact.unread}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="communication-main">
        {selectedContact ? (
          <>
            <div className="communication-header">
              <div className="contact-profile">
                <img src={selectedContact.avatar} alt={selectedContact.name} />
                <div className="contact-details">
                  <h3>{selectedContact.name}</h3>
                  <p>{selectedContact.specialization}</p>
                </div>
              </div>
              <div className="communication-actions">
                <button
                  className="icon-btn"
                  onClick={() => initiateCall('audio')}
                  title="Audio Call"
                >
                  <FaPhone />
                </button>
              </div>
            </div>

            <div className="communication-tabs">
              <button
                className={`tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
                onClick={() => setActiveTab('messages')}
              >
                <FaEnvelope /> Messages
              </button>
              <button
                className={`tab-btn ${activeTab === 'calls' ? 'active' : ''}`}
                onClick={() => setActiveTab('calls')}
              >
                <FaHistory /> Call History
              </button>
            </div>

            <div className="communication-content">
              {activeTab === 'messages' ? (
                <>
                  <div className="messages-container">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`message ${msg.sender === 'client' ? 'sent' : 'received'}`}
                      >
                        <div className="message-content">
                          <p>{msg.content}</p>
                          <span className="message-time">
                            {formatDate(msg.timestamp)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form className="message-form" onSubmit={handleSendMessage}>
                    <input
                      type="text"
                      placeholder="Type your message..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="message-input"
                    />
                    <button
                      type="submit"
                      className="send-btn"
                      disabled={!message.trim()}
                    >
                      Send
                    </button>
                  </form>
                </>
              ) : (
                <div className="calls-container">
                  {calls.length === 0 ? (
                    <div className="no-calls">No call history</div>
                  ) : (
                    calls.map((call) => (
                      <div key={call.id} className="call-item">
                        <div className="call-icon">
                          <FaPhone />
                        </div>
                        <div className="call-details">
                          <p className="call-type">Audio Call</p>
                          <p className="call-time">
                            {formatDate(call.timestamp)}
                          </p>
                        </div>
                        <div className="call-duration">{call.duration}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="no-selection">
            <FaUserCircle className="no-selection-icon" />
            <h3>Select a contact to start communication</h3>
            <p>
              Choose a lawyer from your legal team to view messages or call
              history
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Communication;
