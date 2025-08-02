"use client";
import { FormEvent, useState } from "react";
import { Button } from "./ui/button";

type TweetItem = {
  text: string;
  images: File[];
};

export function TweetThreadForm() {
  const [tweets, setTweets] = useState<TweetItem[]>([{ text: "", images: [] }]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add a new tweet to thread
  const addTweet = () => setTweets((prev) => [...prev, { text: "", images: [] }]);

  // Remove a tweet from thread
  const removeTweet = (idx: number) => {
    if (tweets.length === 1) return;
    setTweets((prev) => prev.filter((_, i) => i !== idx));
  };

  // Change tweet text
  const updateTweet = (idx: number, text: string) => {
    setTweets((prev) => prev.map((t, i) => (i === idx ? { ...t, text } : t)));
  };

  // Change images
  const updateImages = (idx: number, files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files).slice(0, 4); // Max 4 images per tweet
    setTweets((prev) => prev.map((t, i) => (i === idx ? { ...t, images: arr } : t)));
  };

  // Submit the thread
  const submitThread = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(null);
    let lastTweetId: string | undefined = undefined;
    try {
      for (let i = 0; i < tweets.length; i++) {
        const { text, images } = tweets[i];
        if (!text.trim()) throw new Error("متن توییت شماره " + (i + 1) + " خالی است.");
        const formData = new FormData();
        formData.append("text", text);
        if (lastTweetId) formData.append("inReplyToId", lastTweetId);
        images.forEach((img, idx) => formData.append("images", img));
        const res = await fetch("/api/tweet", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "خطا در ارسال توییت شماره " + (i + 1));
        lastTweetId =
          data.tweet?.data?.id_str ||
          data.tweet?.data?.id ||
          data.tweet?.data?.id_string ||
          data.tweet?.data?.id;
        if (!lastTweetId) throw new Error("شناسه توییت شماره " + (i + 1) + " دریافت نشد.");
      }
      setSuccess(true);
      setTweets([{ text: "", images: [] }]);
    } catch (err: any) {
      setError(err.message || "خطا در ارسال رشتو");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="w-full max-w-md flex flex-col gap-4 border rounded-lg p-4 shadow bg-white dark:bg-zinc-900 mt-8"
      onSubmit={submitThread}
    >
      <label className="font-bold">رشتو توییت جدید (با عکس)</label>
      {tweets.map((tweet, idx) => (
        <div key={idx} className="flex flex-col gap-2 border-b pb-4 mb-4">
          <div className="flex gap-2 items-start">
            <textarea
              value={tweet.text}
              onChange={(e) => updateTweet(idx, e.target.value)}
              rows={3}
              className="border rounded p-2 w-full text-black dark:text-white dark:bg-zinc-800"
              maxLength={280}
              placeholder={`توییت شماره ${idx + 1}`}
              required
            />
            {tweets.length > 1 && (
              <Button
                type="button"
                variant="destructive"
                className="h-10 mt-1"
                onClick={() => removeTweet(idx)}
              >
                حذف
              </Button>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => updateImages(idx, e.target.files)}
            className="block"
          />
          {/* نمایش thumbnail عکس‌ها */}
          {tweet.images.length > 0 && (
            <div className="flex gap-2 mt-2">
              {tweet.images.map((img, i) => (
                <img
                  key={i}
                  src={URL.createObjectURL(img)}
                  alt={`img${i}`}
                  className="w-16 h-16 object-cover rounded"
                />
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={addTweet}
          disabled={tweets.length >= 10}
        >
          + افزودن توییت
        </Button>
        <Button type="submit" className="flex-1" disabled={loading}>
          {loading ? "در حال ارسال..." : "ارسال رشتو"}
        </Button>
      </div>
      {success && (
        <div className="text-green-600">رشتو با موفقیت ارسال شد!</div>
      )}
      {error && <div className="text-red-600">{error}</div>}
    </form>
  );
}
