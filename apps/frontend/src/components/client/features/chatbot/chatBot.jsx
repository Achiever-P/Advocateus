import React, { useState, useRef, useEffect } from 'react';
import userImage from '../../../../assets/client assets/images/user.png';
import i18next from 'i18next';

const ChatInterface = ({ onClose, userIsPaid }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: Date.now(),
      from: 'bot',
      text: '🌐 Please choose your preferred language:',
    },
  ]);
  const [chatMaximized, setChatMaximized] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [languageSelected, setLanguageSelected] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('');

  const messagesContainerRef = useRef(null);

  const suggestionsByLang = {
    en: [
      'What is the status of my case?',
      'I want to book an appointment',
      'How do I upload documents?',
      'Explain Section 420',
    ],
    hi: [
      'मेरे केस की स्थिति क्या है?',
      'मैं अपॉइंटमेंट बुक करना चाहता हूँ',
      'मैं दस्तावेज़ कैसे अपलोड करूँ?',
      'धारा 420 क्या है?',
    ],
    hinglish: [
      'Mere case ka status kya hai?',
      'Mujhe appointment book karna hai',
      'Documents kaise upload karoon?',
      'Section 420 samjhao',
    ],
  };
  const suggestions = suggestionsByLang[selectedLanguage] || [];

  useEffect(() => {
    if (messagesContainerRef.current) {
      const container = messagesContainerRef.current;
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isBotTyping]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      from: 'user',
      text: message,
    };
    setMessages((prev) => [...prev, userMessage]);
    setMessage('');
    setShowSuggestions(false);
    setIsBotTyping(true);

    try {
      const response = await fetch('http://localhost:5001/api/chatbot/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: message, clientId: '123456' }),
      });

      const data = await response.json();
      const botReply = data.reply || '⚠ Sorry, no response received.';

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          from: 'bot',
          text: botReply,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          from: 'bot',
          text: '❌ Server error. Please try again later.',
        },
      ]);
    }

    setIsBotTyping(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setMessage(suggestion);
    setShowSuggestions(false);
  };

  const downloadTranscript = () => {
    const content = messages
      .map((m) => `${m.from === 'user' ? 'You' : 'Bot'}: ${m.text}`)
      .join('\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'chat-transcript.txt';
    link.click();
  };

  const handleHover = (e, enter) => {
    e.currentTarget.style.backgroundColor = enter ? '#1a365d' : '#fff';
    e.currentTarget.style.color = enter ? '#fff' : '#1a365d';
  };

  const handleSendHover = (e, enter) => {
    e.currentTarget.style.backgroundColor = enter ? '#12243b' : '#1a365d';
  };

  const handleLanguageSelect = (lang) => {
    i18next.changeLanguage(lang);
    setSelectedLanguage(lang);
    setLanguageSelected(true);

    setMessages([
      {
        id: Date.now(),
        from: 'bot',
        text: 'Hello! How may I assist you today? Please select an option or type your question.',
      },
    ]);
  };

  const langBtnStyle = {
    padding: '10px 16px',
    borderRadius: 6,
    border: '1px solid #1a365d',
    backgroundColor: '#fff',
    color: '#1a365d',
    cursor: 'pointer',
    fontWeight: 500,
    minWidth: 90,
    textAlign: 'center',
  };

  if (!languageSelected) {
    return (
      <div
        style={{
          width: 380,
          height: '60vh',
          border: '1px solid #2c3e50',
          borderRadius: 10,
          backgroundColor: '#fff',
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header with Close Button */}
        <div
          style={{
            backgroundColor: '#9c4221',
            padding: 10,
            borderRadius: '10px 10px 0 0',
            color: 'white',
            fontWeight: 'bold',
            fontSize: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>AU Assistant</span>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#fff',
              fontSize: 18,
              cursor: 'pointer',
            }}
            title="Close"
            aria-label="Close chatbot"
          >
            ✖
          </button>
        </div>

        {/* Language Selection */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
          }}
        >
          <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 24 }}>
            🌐 Please choose your preferred language:
          </p>
          <div style={{ display: 'flex', gap: 14 }}>
            <button
              onClick={() => handleLanguageSelect('en')}
              style={langBtnStyle}
            >
              English
            </button>
            <button
              onClick={() => handleLanguageSelect('hi')}
              style={langBtnStyle}
            >
              हिंदी
            </button>
            <button
              onClick={() => handleLanguageSelect('hinglish')}
              style={langBtnStyle}
            >
              Hinglish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: chatMaximized ? '95vw' : 380,
        height: chatMaximized ? '95vh' : '80vh',
        margin: chatMaximized ? '2.5vh auto' : 0,
        border: '1px solid #2c3e50',
        borderRadius: 10,
        backgroundColor: '#f8f9fa',
        fontFamily: "'Inter', sans-serif",
        position: 'fixed',
        bottom: chatMaximized ? '2.5vh' : 24,
        right: chatMaximized ? '2.5vw' : 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 24px rgba(44, 62, 80, 0.2)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#9c4221',
          color: '#fff',
          padding: '10px 16px',
          borderRadius: '10px 10px 0 0',
          fontWeight: 600,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src={userImage}
            alt="Bot"
            style={{
              width: 46,
              height: 46,
              borderRadius: '50%',
              objectFit: 'cover',
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            }}
          />
          <h4
            style={{
              marginLeft: 12,
              fontSize: 18,
              lineHeight: '36px',
              transform: 'translateY(4px)',
            }}
          >
            AU Assistant
          </h4>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={downloadTranscript}
            title="Download chat transcript"
            style={{
              fontSize: 20,
              background: 'none',
              border: 'none',
              color: '#ecf0f1',
              cursor: 'pointer',
              userSelect: 'none',
              lineHeight: 1,
            }}
            aria-label="Download chat transcript"
          >
            📄
          </button>
          <button
            onClick={onClose}
            style={{
              fontSize: 18,
              background: 'none',
              border: 'none',
              color: '#ecf0f1',
              cursor: 'pointer',
              userSelect: 'none',
            }}
            aria-label="Close chat"
          >
            ✖
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px 16px',
          backgroundColor: '#fff',
          maxHeight: '100%',
          overscrollBehavior: 'contain',
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              justifyContent: msg.from === 'bot' ? 'flex-start' : 'flex-end',
              marginBottom: 12,
              animation: 'flowIn 0.5s ease forwards',
              opacity: 0,
            }}
            className="chat-message"
          >
            {msg.from === 'bot' && (
              <img
                src={userImage}
                alt="Bot"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  marginRight: 10,
                  objectFit: 'cover',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  alignSelf: 'flex-start',
                }}
              />
            )}
            <div
              style={{
                backgroundColor: msg.from === 'bot' ? '#ecf0f1' : '#1a365d',
                color: msg.from === 'bot' ? '#2c3e50' : '#fff',
                padding: '12px 16px',
                borderRadius: 18,
                maxWidth: '75%',
                fontSize: 15,
                lineHeight: 1.6,
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
                boxShadow:
                  msg.from === 'bot'
                    ? 'none'
                    : '0 2px 8px rgba(26, 54, 93, 0.3)',
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isBotTyping && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              color: '#7f8c8d',
              fontSize: 14,
              marginLeft: 4,
            }}
          >
            <img
              src={userImage}
              alt="Bot"
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                marginRight: 10,
                objectFit: 'cover',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            />
            <em>Assistant is typing...</em>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {showSuggestions && (
        <div
          style={{
            padding: '8px 16px 12px 16px',
            backgroundColor: '#f9f9f9',
            borderTop: '1px solid #ddd',
          }}
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              onMouseEnter={(e) => handleHover(e, true)}
              onMouseLeave={(e) => handleHover(e, false)}
              style={{
                width: '100%',
                padding: 10,
                marginBottom: 8,
                backgroundColor: '#fff',
                border: '1px solid #1a365d',
                borderRadius: 8,
                color: '#1a365d',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'background-color 0.3s, color 0.3s',
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div
        style={{
          padding: '14px 16px',
          borderTop: '1px solid #ddd',
          display: 'flex',
          gap: 10,
          backgroundColor: '#fefefe',
        }}
      >
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={i18next.t('Type your message...')}
          style={{
            flex: 1,
            padding: '12px 14px',
            border: '1.5px solid #1a365d',
            borderRadius: 8,
            fontSize: 15,
            outline: 'none',
            transition: 'border-color 0.3s',
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = '#12243b')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#1a365d')}
          disabled={isBotTyping} // optional: disable input while bot is typing
        />
        <button
          onClick={handleSend}
          onMouseEnter={(e) => handleSendHover(e, true)}
          onMouseLeave={(e) => handleSendHover(e, false)}
          style={{
            padding: '0 22px',
            backgroundColor: '#1a365d',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            fontSize: 15,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.3s',
          }}
          disabled={isBotTyping} // disable button while bot is typing
        >
          Send
        </button>
      </div>

      {/* Animation */}
      <style>
        {`
        @keyframes flowIn {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .chat-message {
          animation-fill-mode: forwards;
        }
        `}
      </style>
    </div>
  );
};

export default ChatInterface;
