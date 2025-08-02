import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { TwitterApi } from "twitter-api-v2";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken || !session?.accessSecret) {
    return NextResponse.json({ error: "Unauthorized or missing accessSecret" }, { status: 403 });
  }
  try {
    const client = new TwitterApi({
      appKey: process.env.TWITTER_CLIENT_ID!,
      appSecret: process.env.TWITTER_CLIENT_SECRET!,
      accessToken: session.accessToken,
      accessSecret: session.accessSecret,
    });
    // Get user info (v2.me includes public_metrics)
    const { data: user } = await client.v2.me({
      "user.fields": [
        "profile_image_url",
        "public_metrics",
        "username",
        "name",
        "description",
        "verified",
      ],
    }); 
    // Get followers count (already in public_metrics)
    // If you want followers list:
    // const followers = await client.v2.followers(user.id, { 'user.fields': ['profile_image_url','username','name'] });
    return NextResponse.json({ user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
