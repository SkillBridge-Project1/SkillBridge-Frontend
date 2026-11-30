import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuthState } from '@/features/auth/useAuth';
import { useSocket } from '@/features/socket/useSocket';

export function useConversationSocket(conversationId: string, partnerUserId?: string) {
  const { user } = useAuthState();
  const { socket, isConnected } = useSocket();
  const [partnerTyping, setPartnerTyping] = useState(false);

  const typingThrottleRef = useRef<number>(0);
  const autoHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!socket || !isConnected || !conversationId || !user?.id) {
      return;
    }

    socket.emit('conversation:join', { conversationId });

    const handleTypingStarted = (payload: { conversationId: string; userId: string }) => {
      if (
        payload.conversationId === conversationId &&
        payload.userId !== user.id &&
        (!partnerUserId || payload.userId === partnerUserId)
      ) {
        setPartnerTyping(true);
        if (autoHideTimerRef.current) clearTimeout(autoHideTimerRef.current);
        autoHideTimerRef.current = setTimeout(() => {
          setPartnerTyping(false);
        }, 5000);
      }
    };

    const handleTypingStopped = (payload: { conversationId: string; userId: string }) => {
      if (payload.conversationId === conversationId && payload.userId !== user.id) {
        setPartnerTyping(false);
        if (autoHideTimerRef.current) {
          clearTimeout(autoHideTimerRef.current);
          autoHideTimerRef.current = null;
        }
      }
    };

    socket.on('typing:started', handleTypingStarted);
    socket.on('typing:stopped', handleTypingStopped);

    return () => {
      socket.emit('conversation:leave', { conversationId });
      socket.off('typing:started', handleTypingStarted);
      socket.off('typing:stopped', handleTypingStopped);
      if (autoHideTimerRef.current) {
        clearTimeout(autoHideTimerRef.current);
        autoHideTimerRef.current = null;
      }
      setPartnerTyping(false);
    };
  }, [conversationId, isConnected, partnerUserId, socket, user?.id]);

  const emitTypingStart = useCallback(() => {
    if (!socket || !isConnected || !conversationId) return;
    const now = Date.now();
    if (now - typingThrottleRef.current < 1000) return;
    typingThrottleRef.current = now;
    socket.emit('typing:start', { conversationId });
  }, [conversationId, isConnected, socket]);

  const emitTypingStop = useCallback(() => {
    if (!socket || !isConnected || !conversationId) return;
    socket.emit('typing:stop', { conversationId });
  }, [conversationId, isConnected, socket]);

  return {
    partnerTyping: isConnected ? partnerTyping : false,
    emitTypingStart,
    emitTypingStop,
  };
}
