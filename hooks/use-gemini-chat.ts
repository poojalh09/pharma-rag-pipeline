import { useState, useCallback, useRef } from 'react';
import { GeminiService } from '@/lib/gemini-service';
import { GEMINI_CONFIG } from '@/config/gemini';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface UseGeminiChatProps {
  initialMessages?: ChatMessage[];
  onError?: (error: Error) => void;
  onMessageReceived?: (message: ChatMessage) => void;
  onMessageSent?: (message: ChatMessage) => void;
}

export function useGeminiChat(apiKey: string, modelId: string = GEMINI_CONFIG.DEFAULT_MODEL, options: UseGeminiChatProps = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>(options.initialMessages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const geminiService = useRef<GeminiService | null>(null);

  // Initialize Gemini service with provided API key or default from config
  const effectiveApiKey = apiKey || GEMINI_CONFIG.DEFAULT_API_KEY;
  if (effectiveApiKey && (!geminiService.current || geminiService.current.apiKey !== effectiveApiKey)) {
    geminiService.current = new GeminiService(effectiveApiKey, modelId);
  }

  // Update error handler when error changes
  const handleError = useCallback((err: Error) => {
    setError(err);
    if (options.onError) {
      options.onError(err);
    }
  }, [options]);

  const sendMessage = useCallback(async (
    content: string,
    messageOptions: {
      files?: File[];
      modelId?: string;
      generationConfig?: any;
    } = {}
  ) => {
    if (!geminiService.current) {
      const err = new Error('Gemini service not initialized');
      handleError(err);
      throw err;
    }

    setIsLoading(true);
    setError(null);

    const message: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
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
      // Update model if needed
      if (messageOptions.modelId && messageOptions.modelId !== modelId) {
        geminiService.current.setModel(messageOptions.modelId);
      }

      // Send the message to Gemini
      const response = await geminiService.current.sendMessage(content, {
        files: messageOptions.files,
        generationConfig: messageOptions.generationConfig,
      });

      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.text,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Notify parent component
      if (options.onMessageReceived) {
        options.onMessageReceived(assistantMessage);
      }
      
      return assistantMessage;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('An unknown error occurred');
      handleError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [geminiService, modelId, options, handleError]);

  const clearMessages = useCallback(() => {
    if (geminiService.current) {
      geminiService.current.clearChatHistory();
    }
    setMessages([]);
    setError(null);
  }, [geminiService]);

  const setModel = useCallback((modelId: string) => {
    if (geminiService.current) {
      return geminiService.current.setModel(modelId);
    }
    return modelId;
  }, [geminiService]);

  return {
    messages,
    sendMessage,
    isLoading,
    error,
    clearMessages,
    setModel,
  };
}
