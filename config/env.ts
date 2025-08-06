// Environment configuration
export const ENV_CONFIG = {
  // Get Cortex API key from environment variable or prompt the user
  get CORTEX_API_KEY() {
    if (typeof window !== 'undefined') {
      // In browser, check localStorage
      return localStorage.getItem('cortexApiKey') || '';
    }
    // In server-side, use environment variable
    return process.env.CORTEX_API_KEY || '';
  },

  // Save API key to localStorage (browser only)
  saveApiKey(apiKey: string) {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('cortexApiKey', apiKey);
        return true;
      } catch (error) {
        console.error('Failed to save API key to localStorage:', error);
        return false;
      }
    }
    return false;
  },

  // Clear saved API key (browser only)
  clearApiKey() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('cortexApiKey');
        return true;
      } catch (error) {
        console.error('Failed to clear API key from localStorage:', error);
        return false;
      }
    }
    return false;
  },

  // Check if API key is set
  get hasApiKey() {
    return !!this.CORTEX_API_KEY;
  },

  // Get default model
  get DEFAULT_MODEL() {
    return 'claude-3-5-sonnet';
  },
};
