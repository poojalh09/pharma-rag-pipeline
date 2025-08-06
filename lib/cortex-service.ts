import { CHAT_CONFIG } from '@/config/chat-config';

interface CortexMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// In-memory message store
const messageStore: Record<string, CortexMessage[]> = {};

export class CortexService {
  private apiKey: string;
  private model: string;
  private chatId: string;

  constructor(apiKey: string, model: string = CHAT_CONFIG.DEFAULT_MODEL, chatId: string = 'default') {
    this.apiKey = apiKey;
    this.model = model;
    this.chatId = chatId;
    
    // Initialize message store for this chat
    if (!messageStore[this.chatId]) {
      messageStore[this.chatId] = [];
    }
  }

  private async makeApiRequest(endpoint: string, options: RequestInit = {}) {
    try {
      const response = await fetch(`${CHAT_CONFIG.API.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `API request failed with status ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async chat(messages: CortexMessage[], modelConfig: {
    temperature?: number;
    maxTokens?: number;
    topP?: number;
  } = {}) {
    try {
      // Store messages in memory
      messageStore[this.chatId] = [...messageStore[this.chatId], ...messages];
      
      // Only keep the most recent messages
      if (messageStore[this.chatId].length > CHAT_CONFIG.MESSAGE_STORAGE.maxMessages) {
        messageStore[this.chatId] = messageStore[this.chatId].slice(-CHAT_CONFIG.MESSAGE_STORAGE.maxMessages);
      }

      const response = await this.makeApiRequest(`/model/ask/${this.model}`, {
        method: 'POST',
        body: JSON.stringify({
          messages: messageStore[this.chatId],
          ...modelConfig,
        }),
      });

      // Store assistant's response
      if (response.choices?.[0]?.message) {
        messageStore[this.chatId].push(response.choices[0].message);
      }

      return response;
    } catch (error) {
      console.error('Error in CortexService.chat:', error);
      throw error;
    }
  }

  async getModels() {
    try {
      // Try to get models from API first
      try {
        return await this.makeApiRequest('/model');
      } catch (error) {
        console.warn('Failed to fetch models from API, using default models');
        return CHAT_CONFIG.AVAILABLE_MODELS;
      }
    } catch (error) {
      console.error('Error in CortexService.getModels:', error);
      return CHAT_CONFIG.AVAILABLE_MODELS; // Fallback to default models
    }
  }

  // Get chat history
  getChatHistory() {
    return [...(messageStore[this.chatId] || [])];
  }

  // Clear chat history
  clearChatHistory() {
    if (messageStore[this.chatId]) {
      messageStore[this.chatId] = [];
    }
    return true;
  }
}
