import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import io from 'socket.io-client';
import { useAuth } from './client/AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const auth = useAuth();
  const token = auth?.token;

  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    console.log('🔍 SocketContext - auth object:', auth);
    console.log('🔍 SocketContext - token from auth:', token);
    console.log(
      '🔍 SocketContext - localStorage token:',
      localStorage.getItem('token')
    );
    console.log(
      '🔍 SocketContext - localStorage authToken:',
      localStorage.getItem('authToken')
    );
    console.log(
      '🔍 SocketContext - localStorage accessToken:',
      localStorage.getItem('accessToken')
    );
    console.log('🔍 SocketContext - token type:', typeof token);
    console.log('🔍 SocketContext - token length:', token ? token.length : 0);
    console.log(
      '🔍 SocketContext - token structure check:',
      token ? token.split('.').length === 3 : 'No token'
    );
    console.log('🔍 SocketContext - Full token for debugging:', token);
    console.log(
      '🔍 SocketContext - Token parts:',
      token ? token.split('.') : 'No token'
    );

    // Check all localStorage keys for debugging
    console.log('🔍 SocketContext - All localStorage keys:');
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.includes('token') || key.includes('auth') || key.includes('user'))
      ) {
        console.log(`🔍 SocketContext - ${key}:`, localStorage.getItem(key));
      }
    }

    // Try to get token from multiple sources, but filter out null/undefined values
    const tokenFromAuth = token;
    const tokenFromStorage = localStorage.getItem('token');
    const authTokenFromStorage = localStorage.getItem('authToken');
    const accessTokenFromStorage = localStorage.getItem('accessToken');

    console.log('🔍 SocketContext - Available tokens:');
    console.log(
      '  - From auth context:',
      tokenFromAuth ? 'exists' : 'null/undefined'
    );
    console.log(
      '  - From localStorage token:',
      tokenFromStorage ? 'exists' : 'null/undefined'
    );
    console.log(
      '  - From localStorage authToken:',
      authTokenFromStorage ? 'exists' : 'null/undefined'
    );
    console.log(
      '  - From localStorage accessToken:',
      accessTokenFromStorage ? 'exists' : 'null/undefined'
    );

    const tokenToUse =
      tokenFromAuth ||
      tokenFromStorage ||
      authTokenFromStorage ||
      accessTokenFromStorage;

    if (!tokenToUse || tokenToUse === 'null' || tokenToUse === 'undefined') {
      console.log(
        '❌ SocketContext - No valid token available from any source, skipping socket connection'
      );
      console.log('❌ SocketContext - tokenToUse value:', tokenToUse);
      return;
    }

    console.log(
      '🔍 SocketContext - Using token:',
      tokenToUse.substring(0, 20) + '...'
    );
    console.log(
      '🔍 SocketContext - Token structure check for used token:',
      tokenToUse.split('.').length === 3
    );

    const socketUrl = (
      process.env.REACT_APP_API_URL || 'http://localhost:5001/api'
    ).replace('/api', '');
    console.log('🔍 SocketContext - Socket URL:', socketUrl);

    try {
      // Clean up existing socket if any
      if (socketRef.current) {
        console.log('🔍 SocketContext - Cleaning up existing socket');
        socketRef.current.disconnect();
      }

      console.log(
        '🔍 SocketContext - Creating new socket with token:',
        tokenToUse.substring(0, 20) + '...'
      );
      console.log('🔍 SocketContext - Full token for debugging:', tokenToUse);

      const newSocket = io(socketUrl, {
        auth: { token: tokenToUse },
        transports: ['websocket'],
        withCredentials: true,
      });

      socketRef.current = newSocket;

      newSocket.on('connect', () => {
        console.log('✅ Socket connected with ID:', newSocket.id);
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('⚠️ Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('❌ Socket connection error:', error);
        console.error('❌ Socket error details:', {
          message: error.message,
          type: error.type,
          description: error.description,
          data: error.data,
        });
      });

      setSocket(newSocket);

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
      };
    } catch (error) {
      console.error('❌ Error creating socket connection:', error);
    }
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
