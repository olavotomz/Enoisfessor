import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { WebSocketMessage } from '../types';
import { config } from '../config';

interface UseWebSocketOptions {
  url?: string;
  autoConnect?: boolean;
}

interface UseWebSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  subscribe: (event: string, callback: (data: any) => void) => void;
  unsubscribe: (event: string) => void;
  emit: (event: string, data: any) => void;
}

export const useWebSocket = (options: UseWebSocketOptions = {}): UseWebSocketReturn => {
  const {
    url = config.wsUrl,
    autoConnect = true,
  } = options;

  const socketRef = useRef<Socket | null>(null);
  const listenersRef = useRef<Map<string, Function>>(new Map());
  const isConnectedRef = useRef(false);

  // Inicializa a conexão WebSocket
  useEffect(() => {
    if (!autoConnect) return;

    try {
      socketRef.current = io(url, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
      });

      socketRef.current.on('connect', () => {
        console.log('WebSocket conectado:', socketRef.current?.id);
        isConnectedRef.current = true;
      });

      socketRef.current.on('disconnect', () => {
        console.log('WebSocket desconectado');
        isConnectedRef.current = false;
      });

      socketRef.current.on('connect_error', (error) => {
        console.error('Erro na conexão WebSocket:', error);
      });

      // Re-registrar listeners após reconexão
      socketRef.current.on('reconnect', () => {
        console.log('WebSocket reconectado');
        listenersRef.current.forEach((callback, event) => {
          if (socketRef.current) {
            socketRef.current.on(event, callback as any);
          }
        });
      });

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
        }
      };
    } catch (error) {
      console.error('Erro ao inicializar WebSocket:', error);
    }
  }, [autoConnect, url]);

  // Subscrever a eventos
  const subscribe = useCallback((event: string, callback: (data: any) => void) => {
    listenersRef.current.set(event, callback);
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
  }, []);

  // Desinscrever de eventos
  const unsubscribe = useCallback((event: string) => {
    listenersRef.current.delete(event);
    if (socketRef.current) {
      socketRef.current.off(event);
    }
  }, []);

  // Emitir eventos
  const emit = useCallback((event: string, data: any) => {
    if (socketRef.current && isConnectedRef.current) {
      socketRef.current.emit(event, data);
    } else {
      console.warn('WebSocket não está conectado');
    }
  }, []);

  return {
    socket: socketRef.current,
    isConnected: isConnectedRef.current,
    subscribe,
    unsubscribe,
    emit,
  };
};
