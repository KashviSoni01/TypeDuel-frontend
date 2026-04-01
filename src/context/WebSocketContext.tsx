import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type MessageHandler = (message: any) => void;

type WebSocketContextType = {
  socket: WebSocket | null;
  isConnected: boolean;
  subscribe: (handler: MessageHandler) => () => void;
};

const WebSocketContext = createContext<WebSocketContextType>({
  socket: null,
  isConnected: false,
  subscribe: () => () => {},
});

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const handlersRef = useRef<Set<MessageHandler>>(new Set());

  useEffect(() => {
    const connectSocket = () => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        return; // Already connected
      }

      const ws = new WebSocket('wss://typeduel-4.onrender.com');

      ws.onopen = () => {
        console.log('✓ WebSocket connected');
        socketRef.current = ws;
        setSocket(ws);
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('📨 Message from server:', message.type, message);
          
          // Dispatch to all subscribers
          handlersRef.current.forEach((handler) => {
            try {
              handler(message);
            } catch (error) {
              console.error('Error in message handler:', error);
            }
          });
        } catch (error) {
          console.error('Error parsing message:', error);
        }
      };

      ws.onclose = () => {
        console.log('✗ WebSocket disconnected');
        setIsConnected(false);
        
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('Attempting to reconnect...');
          connectSocket();
        }, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      socketRef.current = ws;
    };

    connectSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  const subscribe = (handler: MessageHandler) => {
    handlersRef.current.add(handler);
    console.log('✓ Handler subscribed, total handlers:', handlersRef.current.size);

    // Return unsubscribe function
    return () => {
      handlersRef.current.delete(handler);
      console.log('🧹 Handler unsubscribed, total handlers:', handlersRef.current.size);
    };
  };

  return (
    <WebSocketContext.Provider
      value={{
        socket,
        isConnected,
        subscribe,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
}
