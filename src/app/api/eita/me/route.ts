import { EITAYAR_BASE_URL, EITAYAR_TOKEN } from "@/lib/eita/config";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch(EITAYAR_BASE_URL + "/getMe", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${EITAYAR_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    if (!res.ok || data.ok === false) {
      return NextResponse.json(
        { ok: false, error: data?.error || "Send failed" },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
