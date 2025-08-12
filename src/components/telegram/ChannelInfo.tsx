"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  UserCog,
  Calendar,
  Link as LinkIcon,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface ChannelInfoProps {
  channel: {
    title: string;
    username?: string;
    description?: string;
    membersCount?: number;
    adminsCount?: number;
    photo?: {
      photoUrl: string;
      smallFileId: string;
      smallFileUniqueId: string;
      bigFileId: string;
      bigFileUniqueId: string;
    };
    created_at?: number | null;
    inviteLink?: string | null;
    isBotAdmin?: boolean;
  };
}

export function ChannelInfo({ channel }: ChannelInfoProps) { 
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>اطلاعات کانال</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-6">
          {channel.photo && (
            <div className="w-full md:w-1/3 lg:w-1/4"> 
              <div className="relative aspect-square rounded-lg overflow-hidden">
                <Image
                  src={channel.photo.photoUrl}
                  alt={channel.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 300px"
                />
              </div>
            </div>
          )}

          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">{channel.title}</h2>
            {channel.username && (
              <p className="text-muted-foreground mb-4">@{channel.username}</p>
            )}

            {channel.description && (
              <p className="mb-6 text-justify">{channel.description}</p>
            )}
            </div>

            <div className="grid grid-cols-1  gap-4 ">
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <Users className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">تعداد اعضا</p>
                  <p className="font-medium">
                    {channel.membersCount?.toLocaleString("fa-IR") || "نامشخص"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <UserCog className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    تعداد ادمین‌ها
                  </p>
                  <p className="font-medium">
                    {channel.adminsCount?.toLocaleString("fa-IR") || "نامشخص"}
                  </p>
                </div>
              </div>

              {channel.created_at && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <Calendar className="h-5 w-5 text-purple-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">تاریخ ایجاد</p>
                    <p className="font-medium">
                      {new Date(channel.created_at).toLocaleDateString(
                        "fa-IR",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </p>
                  </div>
                </div>
              )}

              {channel.inviteLink && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <LinkIcon className="h-5 w-5 text-amber-500" />
                  <div className="overflow-hidden">
                    <p className="text-sm text-muted-foreground">لینک دعوت</p>
                    <Link
                      href={channel.inviteLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline truncate block"
                    >
                      {channel.inviteLink}
                    </Link>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <ShieldCheck
                  className={`h-5 w-5 ${
                    channel.isBotAdmin ? "text-green-500" : "text-red-500"
                  }`}
                />
                <div>
                  <p className="text-sm text-muted-foreground">وضعیت ربات</p>
                  <p className="font-medium">
                    {channel.isBotAdmin ? "ربات ادمین است" : "ربات ادمین نیست"}
                  </p>
                </div>
              </div>
            </div>
          </div>
   
      </CardContent>
    </Card>
  );
}
