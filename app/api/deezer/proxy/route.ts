import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "Parameter 'url' diperlukan" }, { status: 400 });
  }

  try {
    const parsed = new URL(url);

    // Hanya izinkan host deezer/dzcdn untuk mencegah abuse
    if (!/dzcdn\.net|deezer\.com/.test(parsed.hostname)) {
      return NextResponse.json({ error: "Host tidak diizinkan" }, { status: 400 });
    }

    const resp = await fetch(url, {
      headers: {
        Accept: "*/*",
      },
    });

    if (!resp.ok) {
      return NextResponse.json({ error: "Gagal fetch resource", status: resp.status }, { status: 502 });
    }

    const headers = new Headers(resp.headers);
    // Pastikan CORS diizinkan untuk browser
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Access-Control-Allow-Methods", "GET");
    headers.set("Cache-Control", "public, max-age=3600");

    return new NextResponse(resp.body, { headers });
  } catch (err) {
    console.error("Proxy error:", err);
    return NextResponse.json({ error: "Server proxy error" }, { status: 500 });
  }
}
