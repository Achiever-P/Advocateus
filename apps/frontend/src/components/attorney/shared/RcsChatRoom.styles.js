import styled, { keyframes, css, createGlobalStyle } from 'styled-components';

// Global Styles for the body and root container
export const GlobalChatStyles = createGlobalStyle`
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    min-height: 100vh;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    background-color: #f0f2f5;
  }
`;

// Keyframes
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const bounce = keyframes`
  0%, 100% { transform: scale(1.0); }
  50% { transform: scale(1.2); }
`;

const dotBounce = keyframes`
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-5px); }
`;

// Shared Styles
const theme = {
  primary: '#0d6efd',
  secondary: '#6c757d',
  accent: '#28a745',
  light: '#ffffff',
  dark: '#343a40',
  gray: '#f0f2f5',
  lightGray: '#e9ecef',
  mediumGray: '#adb5bd',
  bubble: '#e9ecef',
  bubbleMine: '#0d6efd',
  text: '#212529',
  textLight: '#495057',
};

// Main Container
export const ChatContainer = styled.div`
  display: flex;
  height: 85vh;
  width: 100%;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  background-color: ${theme.light};
`;

// Sidebar
export const Sidebar = styled.div`
  width: 350px;
  min-width: 300px;
  background-color: ${theme.lightGray};
  border-right: 1px solid ${theme.mediumGray};
  display: flex;
  flex-direction: column;
  padding: 1rem;
  overflow-y: hidden;

  @media (max-width: 768px) {
    width: 100%;
    border-right: none;
  }
`;

export const SearchContainer = styled.div`
  position: relative;
  margin-bottom: 1rem;
  .search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${theme.mediumGray};
  }
`;

export const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid ${theme.mediumGray};
  border-radius: 2rem;
  background-color: ${theme.light};
  outline: none;
  transition: all 0.2s ease;
  &:focus {
    border-color: ${theme.primary};
    box-shadow: 0 0 0 2px rgba(13, 110, 253, 0.25);
  }
`;

export const ThreadItem = styled.div`
  display: flex;
  align-items: center;
  padding: 1rem;
  gap: 1rem;
  cursor: pointer;
  border-radius: 0.75rem;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
  background-color: ${(props) => (props.active ? theme.bubble : 'transparent')};
  position: relative;
  overflow: hidden;

  &:hover {
    background-color: ${theme.bubble};
  }
`;

export const AvatarContainer = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: ${theme.primary};
  color: ${theme.light};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.25rem;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
  }
`;

export const ThreadMeta = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

export const ThreadName = styled.span`
  font-weight: 600;
  font-size: 1rem;
  color: ${theme.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const OnlineStatus = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: ${(props) =>
    props.isOnline ? theme.accent : theme.mediumGray};
  border: 2px solid ${theme.light};
  flex-shrink: 0;
  position: absolute;
  top: 15px;
  left: 45px;
`;

// Main Chat Window
export const MainChat = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: ${theme.gray};
  position: relative;
`;

export const ChatHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background-color: ${theme.light};
  border-bottom: 1px solid ${theme.lightGray};
  position: sticky;
  top: 0;
  z-index: 10;
`;

export const ChatHeaderDetails = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  font-weight: 600;
  font-size: 1.25rem;
  color: ${theme.text};
  .user-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }
`;

export const ChatHeaderActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const IconButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.25rem;
  color: ${theme.mediumGray};
  transition:
    color 0.2s ease,
    transform 0.2s ease;
  &:hover {
    color: ${theme.primary};
    transform: scale(1.1);
  }
`;

export const MessagesList = styled.div`
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const MessageBubble = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  max-width: 70%;
  animation: ${fadeIn} 0.3s ease-out;
  ${(props) =>
    props.isMine &&
    css`
      align-self: flex-end;
      flex-direction: row-reverse;
    `}
`;

export const MessageContent = styled.div`
  padding: 0.75rem 1rem;
  border-radius: 1.25rem;
  font-size: 1rem;
  line-height: 1.4;
  word-break: break-word;
  color: ${(props) => (props.isMine ? theme.light : theme.text)};
  background-color: ${(props) => (props.isMine ? theme.primary : theme.bubble)};
  position: relative;

  .sender-name {
    font-size: 0.75rem;
    font-weight: bold;
    color: ${theme.textLight};
    margin-bottom: 0.25rem;
    display: block;
    ${(props) =>
      props.isMine &&
      css`
        display: none;
      `}
  }
`;

export const MessageTimestamp = styled.span`
  font-size: 0.75rem;
  color: ${(props) =>
    props.isMine ? 'rgba(255, 255, 255, 0.7)' : theme.textLight};
  display: block;
  margin-top: 0.25rem;
  text-align: ${(props) => (props.isMine ? 'right' : 'left')};
`;

export const InputBar = styled.form`
  display: flex;
  align-items: center;
  padding: 1rem 1.5rem;
  background-color: ${theme.light};
  border-top: 1px solid ${theme.lightGray};
  box-shadow: 0 -5px 15px rgba(0, 0, 0, 0.05); /* Added a subtle top shadow */
`;

export const SendButton = styled.button`
  background-color: ${theme.primary};
  color: ${theme.light};
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  cursor: pointer;
  margin-left: 0.5rem;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
  &:hover {
    background-color: #0b5ed7;
  }
  &:disabled {
    background-color: ${theme.mediumGray};
    cursor: not-allowed;
  }
`;

export const TypingIndicator = styled.div`
  display: flex;
  align-items: center;
  color: ${theme.textLight};
  font-style: italic;
  font-size: 0.9rem;
`;

export const TypingDotsStyled = styled.div`
  display: inline-flex;
  gap: 4px;
  &::before,
  &::after,
  & {
    content: '';
    display: block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${theme.mediumGray};
  }
  &::before {
    animation: ${dotBounce} 1.4s ease-in-out infinite;
    animation-delay: -0.32s;
  }
  & {
    animation: ${dotBounce} 1.4s ease-in-out infinite;
    animation-delay: -0.16s;
  }
  &::after {
    animation: ${dotBounce} 1.4s ease-in-out infinite;
  }
`;

export const EmptyChatState = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: ${theme.mediumGray};
  font-size: 1.1rem;
  & > p {
    margin-top: 1rem;
  }
`;
