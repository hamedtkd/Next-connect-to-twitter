'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { ImageUploader } from '@/components/telegram/ImageUploader';

export default function TelegramDashboard() {
  const { data: session } = useSession();
  const [channelUsername, setChannelUsername] = useState('');
  const [channelInfo, setChannelInfo] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [botInfo, setBotInfo] = useState<any>(null);

  useEffect(() => {
    // Fetch bot info when component mounts
    const fetchBotInfo = async () => {
      try {
        const response = await fetch('/api/telegram/bot-info');
        const data = await response.json();
        if (response.ok) {
          setBotInfo(data);
        }
      } catch (error) {
        console.error('Error fetching bot info:', error);
      }
    };

    fetchBotInfo();
  }, []);

  const handleGetChannelInfo = async () => {
    if (!channelUsername) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/telegram/channel-info', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ channelUsername }),
      });
      
      const data = await response.json();
      if (response.ok) {
        setChannelInfo(data);
      } else {
        alert(data.error || 'Failed to fetch channel info');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred while fetching channel info');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message || !channelInfo) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/telegram/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatId: channelInfo.id,
          text: message,
        }),
      });
      
      const data = await response.json();
      if (response.ok) {
        alert('Message sent successfully!');
        setMessage('');
      } else {
        alert(data.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred while sending the message');
    } finally {
      setIsLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card>
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Please sign in to access the Telegram dashboard</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Telegram Channel Manager</h1>
      
      {botInfo && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Bot Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p><strong>Bot Name:</strong> {botInfo.first_name}</p>
            <p><strong>Username:</strong> @{botInfo.username}</p>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Channel Information</CardTitle>
          <CardDescription>
            Enter a Telegram channel username (with or without @) to get information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="@channel_username"
              value={channelUsername}
              onChange={(e) => setChannelUsername(e.target.value.replace('@', ''))}
              className="flex-1"
            />
            <Button 
              onClick={handleGetChannelInfo}
              disabled={!channelUsername || isLoading}
            >
              {isLoading ? 'Loading...' : 'Get Info'}
            </Button>
          </div>
          
          {channelInfo && (
            <div className="mt-4 p-4 border rounded-lg bg-muted/50">
              <h3 className="font-semibold text-lg mb-2">{channelInfo.title}</h3>
              {channelInfo.username && <p>@{channelInfo.username}</p>}
              {channelInfo.description && <p className="mt-2">{channelInfo.description}</p>}
              {channelInfo.member_count && <p className="mt-2">Members: {channelInfo.member_count.toLocaleString()}</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {channelInfo && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>ارسال پیام به کانال</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <textarea
                    className="w-full p-2 border rounded-md min-h-[100px]"
                    placeholder="متن پیام خود را اینجا بنویسید..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={handleSendMessage}
                  disabled={!message || isLoading}
                  className="w-full sm:w-auto"
                >
                  {isLoading ? 'در حال ارسال...' : 'ارسال پیام'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <ImageUploader chatId={channelInfo.id} />
        </>
      )}
    </div>
  );
}
