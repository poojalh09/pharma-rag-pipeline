import { GoogleGenAI } from '@google/genai';
import { GEMINI_CONFIG } from '@/config/gemini';

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  parts: { text: string }[];
}

export class GeminiService {
  private genAI: GoogleGenAI;
  private modelName: string;
  private chatHistory: ChatMessage[] = [];
  public apiKey: string;
  private chatSession: any;

  constructor(apiKey: string, modelName: string = GEMINI_CONFIG.DEFAULT_MODEL) {
    this.apiKey = apiKey;
    this.genAI = new GoogleGenAI({ apiKey });
    this.modelName = modelName;
  }

  async sendMessage(message: string, options: {
    files?: File[];
    modelName?: string;
    generationConfig?: any;
  } = {}) {
    try {
      // Update model if specified
      if (options.modelName) {
        this.modelName = options.modelName;
      }

      // Add user message to history
      const userMessage: ChatMessage = {
        role: 'user',
        parts: [{ text: message }],
      };
      this.chatHistory.push(userMessage);

      // Process files if any
      let content = message;
      
      if (options.files && options.files.length > 0) {
        // For now, we'll just handle the first file
        const file = options.files[0];
        
        if (file.type.startsWith('text/')) {
          // For text files, append the content to the message
          const text = await file.text();
          content = `${message}\n\nFile content (${file.name}):\n${text}`;
        } else if (file.type.startsWith('image/')) {
          // For images, we'll just mention the file in the message
          // as the new API doesn't support direct image uploads in this format
          content = `${message}\n\n[Attached file: ${file.name} - Image processing not implemented in this version]`;
        } else {
          // For other file types, just mention them
          content = `${message}\n\n[Attached file: ${file.name} - File type not supported]`;
        }
      }

      // Send the message to Gemini
      const response = await this.genAI.models.generateContent({
        model: this.modelName,
        contents: content,
        config: {
          ...(options.generationConfig || {}),
          thinkingConfig: {
            thinkingBudget: 0, // Disable thinking for faster responses
          },
        },
      });

      const text = response.text;

      // Add model's response to history
      const modelMessage: ChatMessage = {
        role: 'model',
        parts: [{ text }],
      };
      this.chatHistory.push(modelMessage);

      return {
        text,
        history: [...this.chatHistory],
      };
    } catch (error) {
      console.error('Error in GeminiService.sendMessage:', error);
      throw error;
    }
  }

  async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }

  clearChatHistory() {
    this.chatHistory = [];
    this.chatSession = null;
    return this.chatHistory;
  }

  getChatHistory() {
    return [...this.chatHistory];
  }

  setModel(modelName: string) {
    this.modelName = modelName;
    return this.modelName;
  }
}
