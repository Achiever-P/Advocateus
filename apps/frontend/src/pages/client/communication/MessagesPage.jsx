import React, { useState, useRef, useEffect } from 'react';
import {
  FaArrowLeft,
  FaPaperPlane,
  FaSearch,
  FaEllipsisV,
  FaPhone,
  FaVideo,
} from 'react-icons/fa';
import LawyerService from '../../../api/client/lawyerService'; // import service
import './MessagesPage.css';

const MessagesPage = () => {
  const [contacts, setContacts] = useState([]); // real lawyers
  const [totalLawyers, setTotalLawyers] = useState(0);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(false);
  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);

  useEffect(() => {
    const fetchLawyers = async () => {
      try {
        const res = await LawyerService.getLawyers();

        if (Array.isArray(res)) {
          setContacts(res);
          setTotalLawyers(res.length);
        } else {
          setContacts(res.lawyers || []);
          setTotalLawyers(res.total || res.lawyers?.length || 0);
        }
      } catch (err) {
        console.error('Failed to fetch lawyers:', err.message);
        setContacts([]);
      }
    };

    fetchLawyers();
  }, []);

  const scrollToBottom = () =>
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const newMessage = {
      id: messages.length + 1,
      sender: 'client',
      content: message.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setMessage('');
    messageInputRef.current?.focus();
  };

  const handleContactSelect = (contact) => {
    setSelectedContact(contact);
    setShowMobileChat(true);

    const fullName =
      `${contact.firstName || ''} ${contact.lastName || ''}`.trim();

    setMessages([
      {
        id: 1,
        sender: 'lawyer',
        content: `Hello, I'm ${fullName}. How can I help you today?`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const handleBackToContacts = () => setShowMobileChat(false);

  // ✅ FIXED FILTER
  const filteredContacts = contacts.filter((contact) => {
    const fullName =
      `${contact.firstName || ''} ${contact.lastName || ''}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="messages-page">
      <div className="messages-container">
        {/* Contacts Sidebar */}
        <div
          className={`contacts-sidebar ${showMobileChat ? 'mobile-hidden' : ''}`}
        >
          <div className="sidebar-header">
            <FaArrowLeft
              className="back-icon"
              onClick={() => window.history.back()}
            />
            <h2>Messages</h2>
          </div>

          <div className="search-container">
            <div className="search-input-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search lawyers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="contacts-list">
            {filteredContacts.length === 0 ? (
              <p className="no-results">No lawyers found</p>
            ) : (
              filteredContacts.map((contact) => {
                const fullName =
                  `${contact.firstName || ''} ${contact.lastName || ''}`.trim();
                return (
                  <div
                    key={contact._id || contact.id}
                    className={`contact-item ${selectedContact?._id === contact._id ? 'selected' : ''}`}
                    onClick={() => handleContactSelect(contact)}
                  >
                    <div className="contact-avatar-wrapper">
                      <img
                        src={contact.avatarUrl || 'https://i.pravatar.cc/150'}
                        alt={fullName}
                        className="contact-avatar"
                      />
                      <span
                        className={`status-indicator ${contact.status || 'offline'}`}
                      ></span>
                    </div>
                    <div className="contact-info">
                      <div className="contact-header">
                        <div className="contact-name">{fullName}</div>
                      </div>
                      <div className="contact-last-message">
                        {contact.specialization ||
                          contact.specialties?.join(', ') ||
                          'Available for consultation'}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Panel */}
        <div className={`chat-panel ${showMobileChat ? 'mobile-active' : ''}`}>
          {selectedContact ? (
            <>
              <div className="chat-header">
                <div className="chat-header-left">
                  <FaArrowLeft
                    className="mobile-back-icon"
                    onClick={handleBackToContacts}
                  />
                  <img
                    src={
                      selectedContact.avatarUrl || 'https://i.pravatar.cc/150'
                    }
                    alt={`${selectedContact.firstName} ${selectedContact.lastName}`}
                    className="chat-avatar"
                  />
                  <div className="chat-header-info">
                    <h3>{`${selectedContact.firstName} ${selectedContact.lastName}`}</h3>
                    <span className="status">
                      {selectedContact.status || 'offline'}
                    </span>
                  </div>
                </div>
                <div className="chat-header-actions">
                  <button className="action-btn">
                    <FaPhone />
                  </button>
                  <button className="action-btn">
                    <FaVideo />
                  </button>
                  <button className="action-btn">
                    <FaEllipsisV />
                  </button>
                </div>
              </div>

              <div className="chat-body">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`message-wrapper ${msg.sender === 'client' ? 'sent' : 'received'}`}
                  >
                    <div className="message-bubble">
                      <p className="message-content">{msg.content}</p>
                      <span className="message-timestamp">
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="chat-footer">
                <form onSubmit={handleSendMessage} className="message-form">
                  <input
                    ref={messageInputRef}
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="message-input"
                  />
                  <button
                    type="submit"
                    className={`send-button ${message.trim() ? 'active' : ''}`}
                    disabled={!message.trim()}
                  >
                    <FaPaperPlane />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="no-chat-selected">
              <div className="no-chat-content">
                <div className="no-chat-icon">💬</div>
                <h3>Select a lawyer</h3>
                <p>Choose a lawyer from the sidebar to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
