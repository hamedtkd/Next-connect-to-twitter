"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  Send,
  Clock,
  Image as ImageIcon,
  CalendarIcon,
  Image,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format, addDays } from "date-fns";
import { faIR } from "date-fns/locale/fa-IR";
import { PostScheduler } from "@/components/telegram/PostScheduler";
import { ImageUploader } from "@/components/telegram/ImageUploader";

type EitaMe = {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  is_bot: boolean;
  photo_url: string;
};
export default function EitaaDashboard() {
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [activeTab, setActiveTab] = useState("compose");
  const [channelId, setChannelId] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [isMedia, setIsMedia] = useState(false);
  const [me, setMe] = useState<EitaMe>();
  const [notNotify, setNotNotify] = useState(false);
  const [pin, setPin] = useState(false);
  const [viewCountForDelete, setViewCountForDelete] = useState<number>();

  useEffect(() => {
    const fetchMe = async () => {
      const res = await fetch("/api/eita/me");
      const data = await res.json();
      setMe(data.result);
    };
    fetchMe();
  }, []);
  const handleSchedulePost = async ({
    content,
    scheduledFor,
  }: {
    content: string;
    scheduledFor: Date;
  }) => {
    const previousMessage = message;
    const previousFiles = [...files];
    const previousCaption = caption;
    
    setMessage(content);
    
    try {
      if (files.length > 0) {
        await handleSendMedia(scheduledFor);
      } else {
        await handleSendMessage(scheduledFor);
      }
    } catch (error) {
      setMessage(previousMessage);
      setFiles(previousFiles);
      setCaption(previousCaption);
    }
  };

  const handleSendMedia = async (scheduledFor?: Date) => {
    if ((!message && !files.length) || !channelId) return;
    
    setIsLoading(true);
    const formData = new FormData();
    
    formData.append('chatId', channelId);
    if (message) formData.append('caption', message);
    files.forEach(file => {
      formData.append('photos', file);
    });
    
    if (scheduledFor) {
      formData.append('date', Math.floor(scheduledFor.getTime() / 1000).toString());
    }
    if (notNotify) formData.append('disable_notification', 'true');
    if (pin) formData.append('pin', '1');
    if (viewCountForDelete) formData.append('viewCountForDelete', viewCountForDelete.toString());
    
    try {
      const response = await fetch('/api/eita/send-document', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      if (response.ok) {
        alert('رسانه با موفقیت ارسال شد!');
        setMessage('');
        setFiles([]);
        setCaption('');
      } else {
        throw new Error(data.error || 'خطا در ارسال رسانه');
      }
    } catch (error) {
      console.error('Error sending media:', error);
      alert('خطا در ارسال رسانه');
    } finally {
      setIsLoading(false);
    }
  };
  const handleSendMessage = async (scheduledFor?: Date) => {
    if ((!message && !files.length) || !channelId) return;
    
    // If there are files, use handleSendMedia instead
    if (files.length > 0) {
      return handleSendMedia(scheduledFor);
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/eita/send-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: channelId,
          text: message,
          notify: notNotify,
          date: scheduledFor ? Math.floor(scheduledFor.getTime() / 1000) : null,
          pin: pin,
          viewCountForDelete: viewCountForDelete,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert("پیام با موفقیت ارسال شد!");
        setMessage("");
      } else {
        throw new Error(data.error || "خطا در ارسال پیام");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred while sending the message");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">پنل مدیریت ایتا</h1>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="compose">ارسال پیام</TabsTrigger>
          <TabsTrigger value="me">اطلاعات من</TabsTrigger> 
        </TabsList>

        <TabsContent value="compose">
          <Card>
            <CardHeader>
              <CardTitle>ارسال پیام به کانال ایتا</CardTitle>
              <CardDescription>
                شناسه کانال و پیام خود را وارد کنید تا به ایتا ارسال شود
                Enter channel ID and your message to send to Eitaa
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="شناسه کانال (مثلاً @channel_username یا channel_id)"
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  className="flex-1"
                />
              </div>
              <div className="flex space-x-2">
                <Input
                  placeholder="تعداد بازدید برای حذف خودکار"
                  value={viewCountForDelete}
                  type="number"
                  onChange={(e) =>
                    setViewCountForDelete(Number(e.target.value))
                  }
                  className="flex-1"
                />
              </div>

              <Textarea
                placeholder="متن پیام خود را اینجا بنویسید..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[200px] text-right"
                dir="rtl"
              />
              <div className="flex items-center space-x-2">
                <Switch
                  id="mute"
                  checked={notNotify}
                  onCheckedChange={setNotNotify}
                />
                <label htmlFor="mute" className="mr-2"> ارسال نوتیفیکیشن</label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="pin" checked={pin} onCheckedChange={setPin} />
                <label htmlFor="pin" className="mr-2">سنجاق کردن</label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsMedia(!isMedia)}
                  disabled={!channelId}
                >
                  <Image className="ml-2 h-4 w-4" />
                  {isMedia ? "انصراف" : "رسانه"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsScheduling(!isScheduling)}
                  disabled={!channelId}
                >
                  <Clock className="ml-2 h-4 w-4" />
                  {isScheduling ? "انصراف" : "زمان‌بندی"}
                </Button>

                <Button
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !message}
                >
                  {isLoading ? (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="ml-2 h-4 w-4" />
                  )}
                  ارسال پیام
                </Button>
              </div>
              <div>
                {isScheduling && (
                  <PostScheduler
                    onSchedule={handleSchedulePost}
                    isScheduling={isLoading}
                  />
                )}
              </div>
              <div>
                {isMedia && (
                  <ImageUploader
                    fetchUrl="/api/eita/send-document"
                    chatId={channelId}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="me">
          <Card>
            <CardHeader>
              <CardTitle>اطلاعات من</CardTitle>
              <CardDescription>مشاهده اطلاعات حساب کاربری</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 space-y-4">
                <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    نام کاربری: @{me?.username || 'ندارد'}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    نام: {me?.first_name || 'ثبت نشده'}
                  </p>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    شناسه ربات: {me?.id || 'نامشخص'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
