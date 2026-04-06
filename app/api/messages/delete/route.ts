import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const id = body?.id;

    if (!id) {
      return NextResponse.json({ error: "Parameter 'id' diperlukan" }, { status: 400 });
    }

    const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!serviceRole || !supabaseUrl) {
      console.error("Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL env vars");
      return NextResponse.json({ error: "Server tidak dikonfigurasi (missing service role key)" }, { status: 500 });
    }

    const admin = createClient(supabaseUrl, serviceRole);

    const res = await admin.from("messages").delete().eq("id", id).select();

    if (res.error) {
      console.error("Supabase admin delete error:", res.error);
      return NextResponse.json({ error: res.error.message }, { status: 400 });
    }

    return NextResponse.json({ data: res.data });
  } catch (err) {
    console.error("Delete route error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
