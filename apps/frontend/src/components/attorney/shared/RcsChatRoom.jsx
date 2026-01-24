import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/client/AuthContext';
import { useSocket } from '../../../context/SocketContext';
import api from '../../../services/legal/axios';
import {
  FaPaperclip,
  FaSmile,
  FaPaperPlane,
  FaSearch,
  FaEllipsisV,
  FaComments,
} from 'react-icons/fa';
import styled from 'styled-components';
import {
  GlobalChatStyles,
  ChatContainer,
  Sidebar,
  SearchContainer,
  SearchInput,
  ThreadItem,
  ThreadMeta,
  ThreadName,
  OnlineStatus,
  MainChat,
  ChatHeader,
  ChatHeaderDetails,
  ChatHeaderActions,
  MessagesList,
  MessageBubble,
  MessageContent,
  MessageTimestamp,
  InputBar,
  IconButton,
  SendButton,
  TypingIndicator,
  TypingDotsStyled,
  AvatarContainer,
  EmptyChatState,
} from './RcsChatRoom.styles.js';

// Helper to deduplicate threads by _id
function dedupeThreads(threads) {
  const map = new Map();
  for (const t of threads) {
    map.set(t._id, t);
  }
  return Array.from(map.values());
}

// Helper for avatar
function getAvatar(user) {
  if (!user)
    return (
      <AvatarContainer>
        <span>?</span>
      </AvatarContainer>
    );
  if (user.avatarUrl) {
    return <img src={user.avatarUrl} alt="avatar" className="user-avatar" />;
  }
  const initials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
  return <AvatarContainer>{initials}</AvatarContainer>;
}

// Typing animation (three bouncing dots)
function TypingDots() {
  return <TypingDotsStyled />;
}

// A new styled component to handle the content spacing below the navbar.
const MainWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  padding-top: 80px; /* Adjust this value to the height of your navbar */
  box-sizing: border-box; /* Ensures padding is included in the element's total height and width */
`;

const RcsChatRoom = ({ participantId }) => {
  const { currentUser } = useAuth();
  const { socket } = useSocket();
  const [threads, setThreads] = useState([]);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  // ✅ Load lawyers/employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoadingEmployees(true);
        const res = await api.get('/v1/lawyers');
        setEmployees(res.data);
      } catch (err) {
        console.error('Error fetching employees:', err);
      } finally {
        setLoadingEmployees(false);
      }
    };
    fetchEmployees();
  }, []);

  // ✅ Load chat threads and handle participantId prop
  useEffect(() => {
    if (!currentUser?._id) return;
    const fetchThreads = async () => {
      try {
        setLoadingThreads(true);
        const res = await api.get(`/v1/chat/threads/${currentUser._id}`);
        const uniqueThreads = dedupeThreads(res.data);
        setThreads(uniqueThreads);

        if (participantId) {
          const existingThread = uniqueThreads.find((thread) =>
            thread.participantsDetails.some((p) => p._id === participantId)
          );
          if (existingThread) {
            setSelectedThreadId(existingThread._id);
          } else {
            const newThreadRes = await api.post('/v1/chat/threads', {
              participants: [currentUser._id, participantId],
            });
            setThreads((prev) => [...prev, newThreadRes.data]);
            setSelectedThreadId(newThreadRes.data._id);
          }
        } else if (uniqueThreads.length > 0) {
          setSelectedThreadId(uniqueThreads[0]._id);
        }
      } catch (err) {
        console.error('Error fetching threads:', err);
      } finally {
        setLoadingThreads(false);
      }
    };
    fetchThreads();
  }, [currentUser, participantId]);

  // ✅ Load messages for selected thread
  useEffect(() => {
    if (!selectedThreadId) {
      setMessages([]);
      return;
    }
    const fetchMessages = async () => {
      try {
        setLoadingMessages(true);
        const res = await api.get(`/v1/messages/${selectedThreadId}`);
        setMessages(res.data);
      } catch (err) {
        console.error('Error fetching messages:', err);
      } finally {
        setLoadingMessages(false);
      }
    };
    fetchMessages();
  }, [selectedThreadId]);

  // ✅ Socket: receive new messages and typing notifications
  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (msg) => {
      if (msg.thread_id === selectedThreadId) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const handleTyping = (data) => {
      if (
        data.threadId === selectedThreadId &&
        data.userId !== currentUser._id
      ) {
        setOtherTyping(true);
        setTimeout(() => setOtherTyping(false), 3000);
      }
    };
    socket.on('newMessage', handleNewMessage);
    socket.on('typing', handleTyping);
    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('typing', handleTyping);
    };
  }, [socket, selectedThreadId, currentUser]);

  // ✅ Send typing event
  useEffect(() => {
    if (!socket || !selectedThreadId || !input.trim()) return;
    const timeout = setTimeout(() => {
      socket.emit('typing', {
        threadId: selectedThreadId,
        userId: currentUser._id,
      });
    }, 500);
    return () => clearTimeout(timeout);
  }, [input, socket, selectedThreadId, currentUser]);

  // Helper to find the chat partner
  const findChatPartner = (thread) => {
    return thread.participantsDetails?.find((p) => p._id !== currentUser._id);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedThreadId) return;

    const newMessage = {
      sender_id: currentUser._id,
      thread_id: selectedThreadId,
      message_text: input,
      sent_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput('');

    try {
      const res = await api.post('/v1/messages', newMessage);
      socket.emit('sendMessage', res.data);
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const startNewChat = async (employee) => {
    const existingThread = threads.find((thread) =>
      thread.participantsDetails.some((p) => p._id === employee._id)
    );
    if (existingThread) {
      setSelectedThreadId(existingThread._id);
      return;
    }
    try {
      const newThreadRes = await api.post('/v1/chat/threads', {
        participants: [currentUser._id, employee._id],
      });
      const newThread = newThreadRes.data;
      setThreads((prev) => [...prev, newThread]);
      setSelectedThreadId(newThread._id);
    } catch (err) {
      console.error('Error creating new thread:', err);
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const selectedThread = threads.find((t) => t._id === selectedThreadId);
  const chatPartner = selectedThread ? findChatPartner(selectedThread) : null;

  const combinedList = [
    ...threads,
    ...employees.filter(
      (emp) => !threads.some((t) => t.participants.includes(emp._id))
    ),
  ];
  const filteredList = combinedList.filter((item) => {
    const name =
      item.firstName ||
      (item.participantsDetails ? findChatPartner(item)?.firstName : '');
    return name?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const StatusMessage = styled.div`
    padding: 1rem;
    text-align: center;
    color: #888;
  `;

  return (
    <MainWrapper>
      <GlobalChatStyles />
      <ChatContainer>
        {/* Sidebar */}
        <Sidebar>
          <SearchContainer>
            <FaSearch className="search-icon" />
            <SearchInput
              type="text"
              placeholder="Search chats or contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <div className="threads-list" style={{ flex: 1, overflowY: 'auto' }}>
            {loadingThreads || loadingEmployees ? (
              <StatusMessage>Loading...</StatusMessage>
            ) : filteredList.length === 0 ? (
              <StatusMessage>No matching chats or contacts.</StatusMessage>
            ) : (
              filteredList.map((item) => {
                const isThread = !!item.participants;
                const other = isThread ? findChatPartner(item) : item;
                const isActive = isThread && selectedThreadId === item._id;

                if (!other) return null;

                return (
                  <ThreadItem
                    key={item._id}
                    onClick={() =>
                      isThread
                        ? setSelectedThreadId(item._id)
                        : startNewChat(item)
                    }
                    active={isActive}
                  >
                    {getAvatar(other)}
                    <ThreadMeta>
                      <ThreadName>
                        {other.firstName} {other.lastName}
                      </ThreadName>
                      <span className="last-message-preview">
                        {item.lastMessage?.text
                          ? `${item.lastMessage.sender === currentUser._id ? 'You: ' : ''}${item.lastMessage.text}`
                          : 'Start the conversation!'}
                      </span>
                    </ThreadMeta>
                    <OnlineStatus isOnline={other.isOnline} />
                  </ThreadItem>
                );
              })
            )}
          </div>
        </Sidebar>

        {/* Chat Window */}
        <MainChat>
          {selectedThreadId ? (
            <>
              <ChatHeader>
                <ChatHeaderDetails>
                  {getAvatar(chatPartner)}
                  <span>
                    {chatPartner.firstName} {chatPartner.lastName}
                  </span>
                </ChatHeaderDetails>
                <ChatHeaderActions>
                  <IconButton title="More options">
                    <FaEllipsisV />
                  </IconButton>
                </ChatHeaderActions>
              </ChatHeader>

              <MessagesList>
                {loadingMessages ? (
                  <StatusMessage>Loading messages...</StatusMessage>
                ) : messages.length === 0 && selectedThreadId ? (
                  <EmptyChatState>
                    <p>
                      This is the beginning of your chat with{' '}
                      {chatPartner.firstName}.
                    </p>
                  </EmptyChatState>
                ) : (
                  messages.map((msg, idx) => {
                    const isMe = msg.sender_id === currentUser?._id;
                    return (
                      <MessageBubble key={idx} isMine={isMe}>
                        <MessageContent isMine={isMe}>
                          <span>{msg.message_text}</span>
                          <MessageTimestamp isMine={isMe}>
                            {msg.sent_at
                              ? new Date(msg.sent_at).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : ''}
                          </MessageTimestamp>
                        </MessageContent>
                      </MessageBubble>
                    );
                  })
                )}
                {otherTyping && (
                  <TypingIndicator>
                    <TypingDots />
                    &nbsp;{chatPartner.firstName} is typing...
                  </TypingIndicator>
                )}
                <div ref={messagesEndRef} />
              </MessagesList>

              <InputBar onSubmit={handleSend}>
                <IconButton type="button" title="Emoji">
                  <FaSmile />
                </IconButton>
                <IconButton type="button" title="Attach File">
                  <FaPaperclip />
                </IconButton>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  disabled={!selectedThreadId}
                />
                <SendButton
                  type="submit"
                  disabled={!selectedThreadId || !input.trim()}
                >
                  <FaPaperPlane />
                </SendButton>
              </InputBar>
            </>
          ) : (
            <EmptyChatState>
              <FaComments
                size={80}
                style={{ color: '#ccc', marginBottom: '1rem' }}
              />
              <p>Select a contact to start a conversation.</p>
            </EmptyChatState>
          )}
        </MainChat>
      </ChatContainer>
    </MainWrapper>
  );
};

export default RcsChatRoom;
