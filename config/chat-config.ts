// Chat configuration
export const CHAT_CONFIG = {
  // Enable/disable database features
  USE_DATABASE: false,
  
  // Message storage (in-memory when database is disabled)
  MESSAGE_STORAGE: {
    maxMessages: 100, // Keep last 100 messages in memory
  },
  
  // Default model settings
  DEFAULT_MODEL: 'claude-3-5-sonnet',
  
  // Available models
  AVAILABLE_MODELS: [
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
    { id: 'gpt-4', name: 'GPT-4' },
    { id: 'gpt-4-32k', name: 'GPT-4 32K' },
  ],
  
  // API settings
  API: {
    baseUrl: 'https://chat.lilly.com',
    timeout: 30000, // 30 seconds
  },
  
  // UI settings
  UI: {
    theme: 'system', // 'light', 'dark', or 'system'
    showTokenCount: false,
  },
} as const;
