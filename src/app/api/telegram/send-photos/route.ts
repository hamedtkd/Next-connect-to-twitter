import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import botService from '@/lib/telegram/bot.service';

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const chatId = formData.get('chatId') as string;
    const caption = formData.get('caption') as string;
    const files = formData.getAll('photos') as unknown as File[];

    if (!chatId) {
      return NextResponse.json(
        { error: 'Chat ID is required' },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    // If only one photo, send it directly
    if (files.length === 1) {
      const file = files[0];
      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await botService.sendPhoto(chatId, buffer, caption || '');
      return NextResponse.json({ success: true, result });
    }

    // If multiple photos, send as media group
    const mediaGroup = files.map((file, index) => ({
      type: 'photo' as const,
      media: `attach://photo_${index}.jpg`,
      ...(index === 0 && caption ? { caption } : {}), // Add caption only to first photo
    }));

    // For multiple photos, we'll send them one by one
    // because the media group API is more complex to implement with file uploads
    const results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const buffer = Buffer.from(await file.arrayBuffer());
      const base64Image = buffer.toString('base64');
      
      // Send each photo individually
      const result = await botService.sendPhoto(
        chatId,
        `data:image/jpeg;base64,${base64Image}`,
        i === 0 ? caption : undefined // Add caption only to the first photo
      );
      
      results.push(result);
    }
    
    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    console.error('Error sending photos:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send photos' },
      { status: 500 }
    );
  }
}
