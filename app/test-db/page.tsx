"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TestDB() {
  const [status, setStatus] = useState("Testing...");

  useEffect(() => {
    async function test() {
      const { data, error } = await supabase
        .from("messages")
        .select("count", { count: "exact", head: true });

      if (error) {
        setStatus("❌ Gagal: " + error.message);
      } else {
        setStatus("✅ Sukses! Tabel messages siap dipake");
      }
    }
    test();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-xl">{status}</p>
    </div>
  );
}
