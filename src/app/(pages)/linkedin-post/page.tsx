"use client";
import React, { useState } from "react";
import { useSession, signIn } from "next-auth/react";

export default function LinkedInPostPage() {
  const { data: session, status } = useSession();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  if (status === "loading") return <div>در حال بارگذاری...</div>;

  if (!session || !session.user || !session.accessToken) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 mt-20">
        <p>برای ایجاد پست لینکدین باید وارد حساب لینکدین شوید.</p>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => signIn("linkedin")}
        >
          ورود با لینکدین
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/linkedin/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (data.success) setResult("✅ پست با موفقیت ارسال شد!");
      else setResult(data.error || "خطا در ارسال پست");
    } catch (err) {
      setResult("خطای شبکه");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-20 p-8 bg-white rounded shadow">
      <h1 className="text-2xl mb-6">ایجاد پست لینکدین</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <textarea
          className="border p-3 rounded min-h-[120px]"
          placeholder="متن پست..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-700 text-white rounded disabled:opacity-60"
          disabled={loading || !content.trim()}
        >
          {loading ? "در حال ارسال..." : "ارسال پست"}
        </button>
      </form>
      {result && <div className="mt-4 text-center">{result}</div>}
    </div>
  );
}
