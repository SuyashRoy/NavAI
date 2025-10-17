import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export const useConversationalAI = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const sendMessage = async (content: string, context?: Record<string, unknown>) => {
    setIsProcessing(true);
    
    // Add user message
    const userMessage: Message = { role: 'user', content, timestamp: new Date() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);

    try {
      const { data, error } = await supabase.functions.invoke('conversational-ai', {
        body: { 
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          context 
        }
      });

      if (error) throw error;

      // Add assistant response
      const assistantMessage: Message = { role: 'assistant', content: data.reply, timestamp: new Date() };
      setMessages(prev => [...prev, assistantMessage]);
      
      return data.reply;
    } catch (error) {
      console.error('Conversation error:', error);
      toast({
        title: 'Conversation Error',
        description: error instanceof Error ? error.message : 'Failed to process message',
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return {
    messages,
    isProcessing,
    sendMessage,
    clearMessages,
  };
};