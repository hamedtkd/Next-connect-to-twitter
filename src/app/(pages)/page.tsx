"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { signIn, useSession } from "next-auth/react";
import { TweetThreadForm } from "@/components/TweetThreadForm";

function TwitterUserInfo() {
  const [user, setUser] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLoading(true);
    fetch("/api/twitter/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setUser(data.user);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="my-4">در حال دریافت اطلاعات...</div>;
  if (error) return <div className="text-red-600 my-4">{error}</div>;
  if (!user) return null;
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 border rounded-lg p-4 shadow bg-white dark:bg-zinc-900 my-4 w-full max-w-md">
      <img
        src={user.profile_image_url?.replace("_normal", "_400x400")}
        alt={user.username}
        className="w-20 h-20 rounded-full border"
      />
      <div className="flex flex-col gap-1 w-full">
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg">{user.name}</span>
          {user.verified && <span className="text-blue-500">✔️</span>}
        </div>
        <span className="text-gray-500">@{user.username}</span>
        <span className="text-sm mt-1">{user.description}</span>
        <div className="flex gap-4 mt-2 text-sm">
          <span>توییت‌ها: {user.public_metrics?.tweet_count ?? "-"}</span>
          <span>دنبال‌کننده: {user.public_metrics?.followers_count ?? "-"}</span>
          <span>دنبال‌شونده: {user.public_metrics?.following_count ?? "-"}</span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  // اگر بخواهیم وضعیت سشن را داشته باشیم
  const { data: session } = useSession();
  console.log(session);

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <div className="flex gap-4 items-center flex-col sm:flex-row">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={async () => {
              const res = await signIn("twitter", {
                callbackUrl: "/",
                redirect: false,
              });
              if (res?.url) {
                const popup = window.open(
                  res.url,
                  "twitter-login",
                  "width=600,height=700"
                );
              }
            }}
          >
            ورود با توییتر
          </Button>
        </div>

        {/* User Info - Only show if logged in */}
        {session?.accessToken && <TwitterUserInfo />}

        {/* Tweet Thread Form - Only show if logged in */}
        {session?.accessToken && (
          <TweetThreadForm />
        )}
      </main>
    </div>
  );
}
