import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import botService from '@/lib/telegram/bot.service';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const botInfo = await botService.getBotInfo();
    return NextResponse.json(botInfo);
  } catch (error: any) {
    console.error('Error getting bot info:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get bot info' },
      { status: 500 }
    );
  }
}
