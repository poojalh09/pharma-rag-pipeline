# Cortex AI Chat Integration

This project integrates with Lilly's Cortex API to provide a chat interface powered by Claude 3.5 Sonnet and other models.

## Features

- Chat with Claude 3.5 Sonnet and other supported models
- File upload support (images and PDFs)
- Dark/light theme support
- Responsive design
- In-memory message history (no database required)

## Prerequisites

- Node.js 16+ and npm 8+
- A valid Cortex API key from Lilly

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the root directory with your Cortex API key:

```env
CORTEX_API_KEY=your_api_key_here
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000/cortex-chat](http://localhost:3000/cortex-chat) in your browser.

## Usage

1. Enter your Cortex API key in the settings panel
2. Select a model from the dropdown
3. Type your message and press Enter or click Send
4. Upload files by clicking the paperclip icon
5. Toggle between dark/light theme using the theme button

## Configuration

You can customize the chat behavior by modifying the following files:

- `config/chat-config.ts`: Default models, API settings, and UI preferences
- `lib/cortex-service.ts`: Core service for interacting with the Cortex API
- `app/api/cortex/chat/route.ts`: API route for handling chat requests

## Error Handling

Common errors and solutions:

- **Invalid API Key**: Make sure your API key is correct and has the necessary permissions
- **Network Error**: Check your internet connection and CORS settings
- **Rate Limit Exceeded**: Wait before sending more requests or check your API quota

## Troubleshooting

1. **Chat not responding**:
   - Check your API key
   - Verify network connectivity
   - Look for errors in the browser console

2. **Files not uploading**:
   - Ensure files are in supported formats (JPEG, PNG, PDF)
   - Check file size limits

## License

This project is proprietary software owned by Lilly.
