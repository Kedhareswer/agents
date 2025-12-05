import { NextRequest, NextResponse } from 'next/server';
import { chatWithAgent } from '@/lib/agents/chat-agent';
import { db, chatSessions, chatMessages } from '@/lib/db';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { datasetId, messages, sessionId } = body;

    if (!datasetId || !messages) {
      return NextResponse.json(
        { error: 'datasetId and messages are required' },
        { status: 400 }
      );
    }

    let session;
    if (sessionId) {
      session = await db.query.chatSessions.findFirst({
        where: eq(chatSessions.id, sessionId),
      });
    }

    if (!session) {
      const threadId = `thread-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      [session] = await db.insert(chatSessions).values({
        datasetId,
        threadId,
        title: 'New Chat',
      }).returning();
    }

    const userMessage = messages[messages.length - 1];
    await db.insert(chatMessages).values({
      sessionId: session.id,
      role: 'user',
      content: userMessage.content,
    });

    const result = await chatWithAgent(datasetId, messages, session.threadId);

    const lastMessage = result.messages[result.messages.length - 1];
    let responseContent = '';
    let toolCalls = null;

    if (lastMessage._getType() === 'ai') {
      responseContent = lastMessage.content.toString();
      if ('tool_calls' in lastMessage && lastMessage.tool_calls) {
        toolCalls = lastMessage.tool_calls;
      }
    }

    await db.insert(chatMessages).values({
      sessionId: session.id,
      role: 'assistant',
      content: responseContent,
      toolCalls: toolCalls as any,
    });

    return NextResponse.json({
      sessionId: session.id,
      message: {
        role: 'assistant',
        content: responseContent,
        toolCalls,
      },
    });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat', details: String(error) },
      { status: 500 }
    );
  }
}
