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
    const { channelUsername } = await req.json();
    
    if (!channelUsername) {
      return NextResponse.json(
        { error: 'Channel username is required' },
        { status: 400 }
      );
    }

    const channelInfo = await botService.getChannelInfo(channelUsername);
    return NextResponse.json(channelInfo);
  } catch (error: any) {
    console.error('Error getting channel info:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get channel info' },
      { status: 500 }
    );
  }
}
