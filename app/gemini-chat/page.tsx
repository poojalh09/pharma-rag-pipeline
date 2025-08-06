'use client';

import { useState } from 'react';
import { GeminiChat } from '@/components/gemini-chat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export default function GeminiChatPage() {
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);
  const { theme, setTheme } = useTheme();

  const handleApiKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      setShowApiKeyInput(false);
    }
  };

  const resetApiKey = () => {
    setApiKey('');
    setShowApiKeyInput(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="border-b bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gemini AI Chat</h1>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
            {!showApiKeyInput && (
              <Button variant="outline" onClick={resetApiKey}>
                Change API Key
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {showApiKeyInput ? (
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Enter Your Gemini API Key</CardTitle>
                <CardDescription>
                  Your API key is stored locally in your browser and is never sent to our servers.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleApiKeySubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="api-key" className="text-sm font-medium">
                      Gemini API Key
                    </label>
                    <Input
                      id="api-key"
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter your Gemini API key"
                      required
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Get your API key from{' '}
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Google AI Studio
                      </a>
                    </p>
                  </div>
                  <Button type="submit" className="w-full">
                    Start Chatting
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden h-[80vh] flex flex-col">
            <GeminiChat
              apiKey={apiKey}
              onError={(error) => {
                console.error('Chat error:', error);
                // You could add a toast notification here
              }}
            />
          </div>
        )}
      </main>

      <footer className="border-t bg-white dark:bg-gray-800 py-4 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Powered by Google Gemini AI</p>
          <p className="mt-1">
            Your API key is stored locally in your browser and is never sent to our servers.
          </p>
        </div>
      </footer>
    </div>
  );
}
