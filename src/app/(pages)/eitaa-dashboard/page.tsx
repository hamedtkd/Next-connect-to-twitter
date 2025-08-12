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
    setMessage(content);
    try {
      await handleSendMessage(scheduledFor);
    } catch (error) {
      setMessage(previousMessage);
    }
  };
  const handleSendMessage = async (scheduledFor?: Date) => {
    if (!message) return;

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
        alert("Message sent successfully!");
        setMessage("");
      } else {
        alert(data.error || "Failed to send message");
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
      <h1 className="text-3xl font-bold mb-6">Eitaa Dashboard</h1>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="compose">Compose</TabsTrigger>
          <TabsTrigger value="me">My info</TabsTrigger>
          <TabsTrigger value="documents">Send Docs</TabsTrigger>
        </TabsList>

        <TabsContent value="compose">
          <Card>
            <CardHeader>
              <CardTitle>Send Message to Eitaa Channel</CardTitle>
              <CardDescription>
                Enter channel ID and your message to send to Eitaa
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Channel ID (e.g., @channel_username or channel_id)"
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  className="flex-1"
                />
              </div>
              <div className="flex space-x-2">
                <Input
                  placeholder="View Count For Delete"
                  value={viewCountForDelete}
                  type="number"
                  onChange={(e) =>
                    setViewCountForDelete(Number(e.target.value))
                  }
                  className="flex-1"
                />
              </div>

              <Textarea
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[200px]"
              />
              <div className="flex items-center space-x-2">
                <Switch
                  id="mute"
                  checked={notNotify}
                  onCheckedChange={setNotNotify}
                />
                <label htmlFor="mute">Don't Notify</label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="pin" checked={pin} onCheckedChange={setPin} />
                <label htmlFor="pin">Pin</label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsMedia(!isMedia)}
                  disabled={!channelId}
                >
                  <Image className="mr-2 h-4 w-4" />
                  {isMedia ? "Cancel" : "Media"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsScheduling(!isScheduling)}
                  disabled={!channelId}
                >
                  <Clock className="mr-2 h-4 w-4" />
                  {isScheduling ? "Cancel" : "Schedule"}
                </Button>

                <Button
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !message}
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Send Message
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
              <CardTitle>My info</CardTitle>
              <CardDescription>View my info</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                  {me?.username}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {me?.first_name}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
