// Cortex API Configuration
export const CORTEX_CONFIG = {
  // Default model to use
  DEFAULT_MODEL: 'claude-3-5-sonnet',
  
  // API endpoint
  API_BASE_URL: 'https://chat.lilly.com',
  
  // Available models with their display names
  AVAILABLE_MODELS: [
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
    { id: 'gpt-4', name: 'GPT-4' },
    { id: 'gpt-4-32k', name: 'GPT-4 32K' },
  ],
  
  // Default chat parameters
  DEFAULT_PARAMS: {
    temperature: 0.7,
    max_tokens: 2000,
    top_p: 1,
    frequency_penalty: 0,
    presence_penalty: 0,
  },
} as const;
