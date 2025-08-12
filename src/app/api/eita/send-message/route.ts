import { EITAYAR_BASE_URL, EITAYAR_TOKEN } from "@/lib/eita/config";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { chat_id, text, notify, date, pin, viewCountForDelete } =
      await req.json();

    if (!chat_id || !text) {
      return NextResponse.json(
        { ok: false, error: "chat_id and text required" },
        { status: 400 }
      );
    }
    console.log(chat_id, text, notify, date, pin ? 1 : 0, viewCountForDelete);

    const res: any = await fetch(EITAYAR_BASE_URL + "/sendMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${EITAYAR_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id,
        text,
        disable_notification: notify,
        date,
        pin: pin ? 1 : 0,
        viewCountForDelete: viewCountForDelete ? viewCountForDelete : null,
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: res?.error_code || "Send failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, result: res });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
