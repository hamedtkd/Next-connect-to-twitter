import { NextResponse } from 'next/server';
import TelegramBotService from '@/lib/telegram/bot.service';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const channelId = searchParams.get('channelId');
  const limit = parseInt(searchParams.get('limit') || '5');

  if (!channelId) {
    return NextResponse.json(
      { error: 'Channel ID is required' },
      { status: 400 }
    );
  }

  try {
    const [stats, posts] = await Promise.all([
      TelegramBotService.getChannelStats(channelId),
      TelegramBotService.getPostAnalytics(channelId, limit)
    ]); 

    return NextResponse.json({
      membersGrowth: {
        labels: stats.growthData.dates,
        data: stats.growthData.members
      },
      engagement: {
        labels: posts.map((_, index) => `پست ${index + 1}`).reverse(),
        views: posts.map(post => post.views).reverse(),
        likes: posts.map(post => post.reactions).reverse(),
        shares: posts.map(post => post.forwards).reverse()
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
