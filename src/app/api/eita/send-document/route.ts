import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { EITAYAR_BASE_URL, EITAYAR_TOKEN } from "@/lib/eita/config";

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const chatId = formData.get("chatId") as string;
    const caption = formData.get("caption") as string;
    const files = formData.getAll("photos") as File[];

    if (!chatId) {
      return NextResponse.json(
        { error: "Chat ID is required" },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const sendFile = async (file: File, index: number) => {
      const formData = new FormData();
      let fileName = file.name.toLowerCase();

      if (fileName.endsWith(".gif")) {
        fileName = fileName.replace(/.gif$/, ".gif");
      } else if (fileName.endsWith(".png")) {
        fileName = fileName.replace(/.png$/, ".webp");
      }

      formData.append("chat_id", chatId);
      formData.append("file", file, fileName);
      if (caption && index === 0) {
        formData.append("caption", caption);
      }

      const result = await fetch(EITAYAR_BASE_URL + "/sendFile", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${EITAYAR_TOKEN}`,
        },
        body: formData, // ارسال به صورت FormData
      });

      const data = await result.json();
      return data;
    };

    if (files.length === 1) {
      const result = await sendFile(files[0], 0);
      if (result.ok === false) {
        return NextResponse.json(
          { error: result?.error || "Send failed" },
          { status: 500 }
        );
      }
      return NextResponse.json({ success: true, result });
    } else {
      const results = [];
      for (let i = 0; i < files.length; i++) {
        const result = await sendFile(files[i], i);
        if (result.ok === false) {
          return NextResponse.json(
            { error: result?.error || "Send failed" },
            { status: 500 }
          );
        }
        results.push(result);
      }
      return NextResponse.json({ success: true, results });
    }
  } catch (error: any) {
    console.error("Error sending photos:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send photos" },
      { status: 500 }
    );
  }
}
