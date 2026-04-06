import { Client } from "deezer-ts";

// Create client instance (gak perlu API key untuk public endpoints!)
const client = new Client();

export async function searchTracks(query: string, limit: number = 10) {
  try {
    // Method 1: Pake client langsung
    const results = await client.search(query);

    // Karena response dari search perlu diproses, kita bisa juga pake fetch manual
    // Tapi gue saranin pake fetch manual aja biar lebih kontrol

    return results;
  } catch (error) {
    console.error("Search error:", error);
    throw error;
  }
}

// Alternatif: fetch manual tapi pake proxy
export async function searchTracksViaProxy(query: string) {
  const response = await fetch(
    `/api/deezer/search?q=${encodeURIComponent(query)}`,
  );

  if (!response.ok) {
    throw new Error("Gagal search");
  }

  return response.json();
}
