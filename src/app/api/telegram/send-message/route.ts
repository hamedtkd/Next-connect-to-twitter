import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import botService from '@/lib/telegram/bot.service';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { chatId, text } = await req.json();
    
    if (!chatId || !text) {
      return NextResponse.json(
        { error: 'Chat ID and text are required' },
        { status: 400 }
      );
    }

    const message = await botService.sendMessage(chatId, text);
    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
