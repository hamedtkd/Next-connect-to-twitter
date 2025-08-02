import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { TwitterApi } from "twitter-api-v2";
import { authOptions } from "../auth/[...nextauth]/route";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || !session?.accessSecret) {
    return NextResponse.json({ error: "Unauthorized or missing accessSecret" }, { status: 401 });
  }
  // Parse multipart form data
  const formData = await req.formData();
  const text = formData.get("text");
  const inReplyToId = formData.get("inReplyToId");
  const images = formData.getAll("images"); // array of File/Blob

  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "Missing tweet text" }, { status: 400 });
  }

  const client = new TwitterApi({
    appKey: process.env.TWITTER_CLIENT_ID!,
    appSecret: process.env.TWITTER_CLIENT_SECRET!,
    accessToken: session.accessToken,
    accessSecret: session.accessSecret,
  });
  let media_ids: string[] = [];
  // Upload images to Twitter (max 4)
  if (images && images.length > 0) {
    for (const img of images.slice(0, 4)) {
      // Convert Blob to Buffer for twitter-api-v2
      const arrayBuffer = await (img as Blob).arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      // Use v1.1 endpoint for media upload
      const mediaId = await client.v1.uploadMedia(buffer, {
        mimeType: (img as File).type,
      });
      media_ids.push(mediaId);
    }
  }

  try {
    // Prepare tweet params
    const params: any = { text };
    if (media_ids.length > 0) {
      params.media = { media_ids };
    }
    if (inReplyToId && typeof inReplyToId === "string") {
      params.reply = { in_reply_to_tweet_id: inReplyToId };
    }
    const tweet = await client.v2.tweet(params);
    return NextResponse.json({ tweet });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
