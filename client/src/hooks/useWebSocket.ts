import { useEffect, useRef, useState } from 'react';
import { queryClient } from '@/lib/queryClient';

interface WebSocketMessage {
  type: string;
  data?: any;
  timestamp?: string;
}

export function useWebSocket() {
  const ws = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  const connect = () => {
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        console.log('🔗 WebSocket connected');
        setIsConnected(true);
        
        // Send subscription message
        ws.current?.send(JSON.stringify({ type: 'subscribe' }));
      };

      ws.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log('📨 WebSocket message:', message);
          
          // Handle different message types for auto-refresh
          switch (message.type) {
            case 'cnh_created':
            case 'cnh_updated':
            case 'cnh_deleted':
              // Invalidate CNH-related queries
              queryClient.invalidateQueries({ queryKey: ['/api/cnh-criadas'] });
              queryClient.invalidateQueries({ queryKey: ['/api/stats/dashboard'] });
              break;
              
            case 'admin_updated':
            case 'credit_updated':
              // Invalidate admin and stats queries
              queryClient.invalidateQueries({ queryKey: ['/api/admins'] });
              queryClient.invalidateQueries({ queryKey: ['/api/stats/dashboard'] });
              break;
              
            case 'database_change':
              // General database change - refresh all data
              queryClient.invalidateQueries();
              break;
              
            default:
              console.log('Unknown WebSocket message type:', message.type);
          }
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      };

      ws.current.onclose = () => {
        console.log('🔌 WebSocket disconnected');
        setIsConnected(false);
        
        // Attempt to reconnect after 5 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('🔄 Attempting to reconnect WebSocket...');
          connect();
        }, 5000);
      };

      ws.current.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setIsConnected(false);
      };
    } catch (error) {
      console.error('❌ Failed to create WebSocket connection:', error);
    }
  };

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  const sendMessage = (message: WebSocketMessage) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    }
  };

  return {
    isConnected,
    sendMessage
  };
}