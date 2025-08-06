import { NextResponse } from 'next/server';
import { CortexService } from '@/lib/cortex-service';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { 
      messages, 
      model = 'claude-3-5-sonnet', 
      apiKey,
      chatId = 'default',
      temperature = 0.7,
      maxTokens = 2000,
      topP = 1
    } = await req.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required' },
        { status: 401 }
      );
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    const cortexService = new CortexService(apiKey, model, chatId);
    const response = await cortexService.chat(messages, {
      temperature,
      maxTokens,
      topP,
    });

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error('Error in Cortex chat API:', error);
    const status = (error as any)?.status || 500;
    const message = error instanceof Error ? error.message : 'Failed to process chat request';
    const errorDetails = error instanceof Error && process.env.NODE_ENV === 'development' 
      ? error.stack 
      : undefined;
    
    return NextResponse.json(
      { 
        error: message,
        ...(errorDetails ? { details: errorDetails } : {})
      },
      { status }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const apiKey = searchParams.get('apiKey');
    const chatId = searchParams.get('chatId') || 'default';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required' },
        { status: 401 }
      );
    }

    const cortexService = new CortexService(apiKey, undefined, chatId);
    const history = cortexService.getChatHistory();
    
    return NextResponse.json({ history });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch chat history';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
