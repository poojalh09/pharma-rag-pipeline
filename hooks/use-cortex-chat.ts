import { useState, useCallback, useRef, useEffect } from 'react';
import { CHAT_CONFIG } from '@/config/chat-config';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: number;
}

interface UseCortexChatProps {
  initialMessages?: ChatMessage[];
  onError?: (error: Error) => void;
  onMessageReceived?: (message: ChatMessage) => void;
  onMessageSent?: (message: ChatMessage) => void;
}

export function useCortexChat(apiKey: string, modelId: string = CHAT_CONFIG.DEFAULT_MODEL, options: UseCortexChatProps = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>(options.initialMessages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Update error handler when error changes
  useEffect(() => {
    if (error && options.onError) {
      options.onError(error);
    }
  }, [error, options]);

  const sendMessage = useCallback(async (content: string, messageOptions: {
    role?: 'user' | 'assistant' | 'system';
    files?: File[];
    modelId?: string;
    temperature?: number;
    maxTokens?: number;
    topP?: number;
  } = {}) => {
    if (!apiKey) {
      const err = new Error('API key is required');
      setError(err);
      throw err;
    }

    // Abort any in-progress requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);

    const message: ChatMessage = {
      role: messageOptions.role || 'user',
      content,
      timestamp: Date.now(),
    };

    // Add user message to the chat
    setMessages(prev => [...prev, message]);
    
    // Notify parent component
    if (options.onMessageSent) {
      options.onMessageSent(message);
    }

    try {
      const formData = new FormData();
      
      // Add message data
      formData.append('message', content);
      formData.append('model', messageOptions.modelId || modelId);
      formData.append('apiKey', apiKey);
      
      // Add files if any
      if (messageOptions.files) {
        messageOptions.files.forEach((file, index) => {
          formData.append(`file_${index}`, file);
        });
      }

      const response = await fetch('/api/cortex/chat', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: formData,
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        let errorMessage = 'Failed to get response';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // Ignore JSON parse errors
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.choices?.[0]?.message?.content || 'No response from assistant',
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Notify parent component
      if (options.onMessageReceived) {
        options.onMessageReceived(assistantMessage);
      }
      
      return assistantMessage;
    } catch (err: unknown) {
      // Don't set error if the request was aborted
      const isAbortError = err instanceof Error && err.name === 'AbortError';
      if (!isAbortError) {
        const error = err instanceof Error ? err : new Error('An unknown error occurred');
        setError(error);
        throw error;
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [apiKey, modelId, options]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  const addMessage = useCallback((message: ChatMessage) => {
    setMessages(prev => [...prev, { ...message, timestamp: message.timestamp || Date.now() }]);
  }, []);

  const setMessage = useCallback((index: number, updates: Partial<ChatMessage>) => {
    setMessages(prev => {
      const newMessages = [...prev];
      newMessages[index] = { ...newMessages[index], ...updates };
      return newMessages;
    });
  }, []);

  // Clean up any pending requests on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    messages,
    sendMessage,
    addMessage,
    setMessage,
    clearMessages,
    isLoading,
    error,
  };
}
