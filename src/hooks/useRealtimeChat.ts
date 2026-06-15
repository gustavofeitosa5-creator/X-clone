import { useEffect, useState } from 'react';
import { supabaseClient } from '../context/AuthContext';

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string; // Exibido decriptado vindo da escuta segura do canal backend/realtime
  created_at: string;
}

export function useRealtimeChat(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!conversationId) return;

    // Escuta em tempo real usando Supabase Realtime Channels
    const channel = supabaseClient
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages', 
          filter: `conversation_id=eq.${conversationId}` 
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => [newMsg, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
    };
  }, [conversationId]);

  return { messages, setMessages };
}
