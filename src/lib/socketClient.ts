import { io, type Socket } from 'socket.io-client';
import { env } from '@/config/env';
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket.types';

export type TypedClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let sharedSocket: TypedClientSocket | null = null;

export function getSharedSocket(): TypedClientSocket {
  if (!sharedSocket) {
    sharedSocket = io(env.SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 12,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });
  }
  return sharedSocket;
}

export function setSharedSocketAuth(token: string): void {
  const socket = getSharedSocket();
  socket.auth = { token };
}
