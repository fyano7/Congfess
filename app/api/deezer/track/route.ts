import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Parameter 'id' diperlukan" }, { status: 400 });
  }

  try {
    const deezerUrl = `https://api.deezer.com/track/${encodeURIComponent(id)}`;
    const resp = await fetch(deezerUrl, { headers: { Accept: "application/json" } });
    if (!resp.ok) {
      return NextResponse.json({ error: "Gagal fetch track", status: resp.status }, { status: 502 });
    }
    const data = await resp.json();

    return NextResponse.json(data, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET",
      },
    });
  } catch (err) {
    console.error("Deezer track error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
