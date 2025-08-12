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
import { ChannelInfo } from "@/components/telegram/ChannelInfo";
import { ImageUploader } from "@/components/telegram/ImageUploader";
import { PostPreview } from "@/components/telegram/PostPreview";
import { PostScheduler } from "@/components/telegram/PostScheduler";
import { PostTemplates } from "@/components/telegram/PostTemplates";
import { ChannelAnalytics } from "@/components/telegram/ChannelAnalytics";
import {
  Loader2,
  Send,
  Clock,
  Image as ImageIcon,
  BarChart2,
  LayoutTemplate,
} from "lucide-react";

interface Template {
  id: string;
  title: string;
  content: string;
}

export default function TelegramDashboard() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState("compose");
  const [channelUsername, setChannelUsername] = useState("");
  const [channelInfo, setChannelInfo] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [botInfo, setBotInfo] = useState<any>(null);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateTitle, setTemplateTitle] = useState("");
  const [templates, setTemplates] = useState<Template[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("telegramTemplates");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  useEffect(() => {
    // Fetch bot info when component mounts
    const fetchBotInfo = async () => {
      try {
        const response = await fetch("/api/telegram/bot-info");
        const data = await response.json();
        if (response.ok) {
          setBotInfo(data);
        }
      } catch (error) {
        console.error("Error fetching bot info:", error);
      }
    };

    fetchBotInfo();
  }, []);

  const handleGetChannelInfo = async () => {
    if (!channelUsername) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/telegram/channel-info", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ channelUsername }),
      });

      const data = await response.json();
      if (response.ok) {
        setChannelInfo(data);
      } else {
        alert(data.error || "Failed to fetch channel info");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred while fetching channel info");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (scheduledFor?: Date) => {
    if ((!message && !scheduledFor) || !channelInfo) return;

    const isScheduled = scheduledFor !== undefined;
    const loadingState = isScheduled ? setIsScheduling : setIsLoading;

    loadingState(true);
    try {
      const response = await fetch("/api/telegram/send-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chatId: channelInfo.id,
          text: message,
          scheduledFor: scheduledFor?.toISOString(),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(
          isScheduled
            ? "پست با موفقیت زمان‌بندی شد!"
            : "پیام با موفقیت ارسال شد!"
        );
        if (!isScheduled) {
          setMessage("");
        }
      } else {
        throw new Error(data.error || "Failed to send message");
      }
      return data;
    } catch (error) {
      console.error("Error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "خطای ناشناخته";
      alert(`خطا: ${errorMessage}`);
      throw error;
    } finally {
      loadingState(false);
    }
  };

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

  const handleSelectTemplate = (templateContent: string) => {
    setMessage(templateContent);
    setActiveTab("compose");
  };

  const handleDeleteTemplate = (
    id: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (confirm("آیا از حذف این قالب مطمئن هستید؟")) {
      setTemplates((prevTemplates: Template[]) => {
        const updatedTemplates = prevTemplates.filter((t) => t.id !== id);
        if (typeof window !== "undefined") {
          localStorage.setItem(
            "telegramTemplates",
            JSON.stringify(updatedTemplates)
          );
        }
        return updatedTemplates;
      });
    }
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateTitle.trim() || !message.trim()) return;

    const newTemplate: Template = {
      id: Date.now().toString(),
      title: templateTitle,
      content: message,
    };

    setTemplates((prevTemplates) => {
      const updatedTemplates = [...prevTemplates, newTemplate];
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "telegramTemplates",
          JSON.stringify(updatedTemplates)
        );
      }
      return updatedTemplates;
    });
    setTemplateTitle("");
    setShowTemplateForm(false);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left sidebar */}
        <div className="w-full md:w-1/3 lg:w-1/4 space-y-6">
          {/* Navigation */}
          {channelInfo && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">منو</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant={activeTab === "compose" ? "secondary" : "ghost"}
                  className="w-full justify-start gap-2"
                  onClick={() => setActiveTab("compose")}
                >
                  <Send className="h-4 w-4" />
                  ارسال پست جدید
                </Button>
                <Button
                  variant={activeTab === "templates" ? "secondary" : "ghost"}
                  className="w-full justify-start gap-2"
                  onClick={() => setActiveTab("templates")}
                >
                  <LayoutTemplate className="h-4 w-4" />
                  قالب‌های ذخیره شده
                </Button>
                <Button
                  variant={activeTab === "schedule" ? "secondary" : "ghost"}
                  className="w-full justify-start gap-2"
                  onClick={() => setActiveTab("schedule")}
                >
                  <Clock className="h-4 w-4" />
                  زمان‌بندی پست
                </Button>
                <Button
                  variant={activeTab === "media" ? "secondary" : "ghost"}
                  className="w-full justify-start gap-2"
                  onClick={() => setActiveTab("media")}
                >
                  <ImageIcon className="h-4 w-4" />
                  ارسال رسانه
                </Button>
                <Button
                  variant={activeTab === "analytics" ? "secondary" : "ghost"}
                  className="w-full justify-start gap-2"
                  onClick={() => setActiveTab("analytics")}
                >
                  <BarChart2 className="h-4 w-4" />
                  آمار و تحلیل
                </Button>
              </CardContent>
            </Card>
          )}
          {/* Channel Selector */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">انتخاب کانال</CardTitle>
              <CardDescription>
                نام کاربری کانال را وارد کنید (با @)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="@channel_username"
                  value={channelUsername}
                  onChange={(e) => setChannelUsername(e.target.value)}
                  className="flex-1"
                  dir="ltr"
                />
                <Button
                  onClick={handleGetChannelInfo}
                  disabled={!channelUsername || isLoading}
                  className="shrink-0"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "تایید"
                  )}
                </Button>
              </div>

              {channelInfo && (
                <div className="mt-4">
                  <ChannelInfo channel={channelInfo} />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bot Info Card */}
          {botInfo && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">اطلاعات ربات</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="flex items-center gap-2">
                  <span className="font-medium">نام ربات:</span>
                  <span>{botInfo.first_name}</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="font-medium">یوزرنیم:</span>
                  <span>@{botInfo.username}</span>
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {!channelInfo ? (
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold mb-2">
                به پنل مدیریت تلگرام خوش آمدید
              </h2>
              <p className="text-muted-foreground">
                لطفاً یک کانال تلگرام را انتخاب کنید تا شروع کنید.
              </p>
            </div>
          ) : (
            <>
              {/* Compose Tab */}
              {activeTab === "compose" && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>ارسال پست جدید</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <Textarea
                          className="min-h-[150px] text-base"
                          placeholder="متن پست خود را اینجا بنویسید..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setMessage("")}
                            disabled={!message}
                          >
                            پاک کردن
                          </Button>
                          <Button
                            onClick={() => handleSendMessage()}
                            disabled={!message || isLoading}
                          >
                            {isLoading ? (
                              <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="ml-2 h-4 w-4" />
                            )}
                            ارسال پست
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {message && (
                    <PostPreview
                      content={message}
                      onClear={() => setMessage("")}
                    />
                  )}
                </div>
              )}

              {/* Templates Tab */}
              {activeTab === "templates" && (
                <PostTemplates onSelectTemplate={handleSelectTemplate} />
              )}

              {/* Schedule Tab */}
              {activeTab === "schedule" && (
                <PostScheduler
                  onSchedule={handleSchedulePost}
                  isScheduling={isScheduling}
                />
              )}

              {/* Media Tab */}
              {activeTab === "media" && (
                <ImageUploader
                  fetchUrl="/api/telegram/send-photos"
                  chatId={channelInfo.id}
                />
              )}

              {/* Analytics Tab */}
              {activeTab === "analytics" && (
                <ChannelAnalytics channelId={channelInfo.id} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
