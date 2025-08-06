// Gemini API configuration
export const GEMINI_CONFIG = {
  // Default API Key
  // Note: In production, use environment variables instead of hardcoding the API key
  DEFAULT_API_KEY: 'YOUR_ACTUAL_GEMINI_API_KEY',
  
  // Default model to use
  DEFAULT_MODEL: 'gemini-1.5-pro',
  
  // Available models
  AVAILABLE_MODELS: [
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash' },
    { id: 'gemini-1.0-pro', name: 'Gemini 1.0 Pro' },
  ],
  
  // Default generation config
  DEFAULT_GENERATION_CONFIG: {
    temperature: 0.9,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 2048,
  },
  
  // Safety settings
  SAFETY_SETTINGS: [
    {
      category: 'HARM_CATEGORY_HARASSMENT',
      threshold: 'BLOCK_NONE',
    },
    {
      category: 'HARM_CATEGORY_HATE_SPEECH',
      threshold: 'BLOCK_NONE',
    },
    {
      category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
      threshold: 'BLOCK_NONE',
    },
    {
      category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
      threshold: 'BLOCK_NONE',
    },
  ],
};
