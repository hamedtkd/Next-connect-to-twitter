import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { TwitterApi } from "twitter-api-v2";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const client = new TwitterApi(session.accessToken as string);
    // Get user info (v2.me includes public_metrics)
    const { data: user } = await client.v2.me({ 'user.fields': [
      'profile_image_url', 'public_metrics', 'username', 'name', 'description', 'verified'
    ] });
    // Get followers count (already in public_metrics)
    // If you want followers list:
    // const followers = await client.v2.followers(user.id, { 'user.fields': ['profile_image_url','username','name'] });
    return NextResponse.json({ user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
