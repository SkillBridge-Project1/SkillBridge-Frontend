import { createContext } from 'react';
import type { TypedClientSocket } from '@/lib/socketClient';
import type { SocketConnectionStatus } from '@/types/socket.types';

export interface SocketContextValue {
  socket: TypedClientSocket | null;
  connectionStatus: SocketConnectionStatus;
  isConnected: boolean;
}

export const SocketContext = createContext<SocketContextValue>({
  socket: null,
  connectionStatus: 'disconnected',
  isConnected: false,
});
