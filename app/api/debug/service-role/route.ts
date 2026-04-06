import { NextResponse } from "next/server";

export async function GET() {
  // Only return presence (true/false) to avoid leaking secrets.
  const present = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
  return NextResponse.json({ present });
}
