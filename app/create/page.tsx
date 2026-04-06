"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Player from "@/components/Player";

interface DeezerTrack {
  id: number;
  title: string;
  duration: number;
  preview: string;
  artist: {
    name: string;
  };
  album: {
    cover_medium: string;
    title: string;
  };
}

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<DeezerTrack[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<DeezerTrack | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedBackground, setSelectedBackground] = useState<string | null>(
    null,
  );

  const [formData, setFormData] = useState({
    recipient_name: "",
    sender_name: "Anonymous",
    message_text: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const searchTracks = async () => {
    if (!searchQuery.trim()) {
      alert("Masukkan judul lagu atau nama artis");
      return;
    }

    setSearchLoading(true);
    setSearchResults([]);

    try {
      const res = await fetch(
        `/api/deezer/search?q=${encodeURIComponent(searchQuery)}`,
      );
      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setSearchResults(data.data || []);

      if (data.data?.length === 0) {
        alert("Lagu tidak ditemukan, coba kata kunci lain");
      }
    } catch (error) {
      console.error("Search error:", error);
      alert("Gagal mencari lagu");
    } finally {
      setSearchLoading(false);
    }
  };

  const selectTrack = (track: DeezerTrack) => {
    setSelectedTrack(track);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTrack) {
      alert("Pilih lagu dulu bro!");
      return;
    }

    if (!formData.recipient_name.trim()) {
      alert("Nama penerima harus diisi!");
      return;
    }

    if (!formData.message_text.trim()) {
      alert("Pesan harus diisi!");
      return;
    }

    setSubmitting(true);

    try {
      const insertPayload: any = {
        recipient_name: formData.recipient_name.trim(),
        sender_name: formData.sender_name.trim() || "Anonymous",
        message_text: formData.message_text.trim(),
        song_title: selectedTrack.title,
        song_artist: selectedTrack.artist.name,
        song_preview: selectedTrack.preview,
        song_cover: selectedTrack.album.cover_medium,
        deezer_track_id: selectedTrack.id.toString(),
        views: 0,
      };

      if (selectedBackground) insertPayload.background = selectedBackground;

      const res = await supabase.from("messages").insert(insertPayload);

      if (res.error) {
        console.warn(
          "Insert error, retrying without background if needed:",
          res.error.message,
        );
        if (
          res.error.message &&
          /column .* does not exist/i.test(res.error.message)
        ) {
          const fallback = await supabase.from("messages").insert({
            ...insertPayload,
            background: undefined,
          });
          if (fallback.error) {
            console.error("Supabase error after retry:", fallback.error);
            alert("Gagal menyimpan pesan: " + fallback.error.message);
            return;
          }
        } else {
          console.error("Supabase error:", res.error);
          alert("Gagal menyimpan pesan: " + res.error.message);
          return;
        }
      }

      router.push("/browse?success=true");
    } catch (error: any) {
      console.error("Submit error:", error);
      alert("Gagal mengirim pesan: " + (error.message || "Unknown error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      searchTracks();
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-12">
          <Link
            href="/"
            className="w-12 h-12 glassmorphism rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/20 transition-all transform hover:scale-110"
          >
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-4xl md:text-5xl font-bold gradient-text">
              {step === 1 ? "🎵 Pilih Lagu" : "💌 Tulis Pesan"}
            </h1>
            <p className="text-gray-400 mt-1">
              {step === 1
                ? "Cari lagu dari Deezer yang mewakili perasaanmu"
                : "Ekspresikan hatimu dengan kata-kata spesial"}
            </p>
          </div>
        </div>

        {/* Step 1: Search Lagu */}
        {step === 1 ? (
          <div className="space-y-6 max-w-4xl mx-auto">
            {/* Search Box */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-linear-to-r from-purple-500 to-blue-500 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-300" />
              <div className="relative flex gap-3 glassmorphism rounded-2xl p-2 group-hover:bg-white/10 transition">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Cari lagu... (contoh: Pasilyo, Dewa 19, Tulus)"
                  className="flex-1 px-6 py-3.5 bg-transparent outline-none text-white placeholder-gray-600 text-lg"
                  disabled={searchLoading}
                />
                <button
                  onClick={searchTracks}
                  disabled={searchLoading}
                  className="px-8 py-3.5 bg-linear-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 flex items-center gap-2 font-semibold"
                >
                  {searchLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Search size={22} />
                  )}
                  <span className="hidden sm:inline">Cari</span>
                </button>
              </div>
            </div>

            {/* Search Results */}
            <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-2">
              {searchResults.map((track) => (
                <button
                  key={track.id}
                  onClick={() => selectTrack(track)}
                  className="w-full glassmorphism rounded-2xl p-4 hover:bg-white/20 hover:shadow-lg transition-all text-left flex items-center gap-4 group border border-white/10 hover:border-white/30"
                >
                  <div className="relative w-16 h-16 shrink-0">
                    <img
                      src={track.album.cover_medium}
                      alt={track.album.title}
                      className="w-full h-full object-cover rounded-lg shadow-md group-hover:scale-110 transition-transform"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://via.placeholder.com/64?text=🎵";
                      }}
                    />
                    {track.preview && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center text-xs font-bold text-black animate-pulse">
                        ✓
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg text-white group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-purple-400 group-hover:to-blue-400 group-hover:bg-clip-text transition-all truncate">
                      {track.title}
                    </h3>
                    <p className="text-gray-400 group-hover:text-gray-300 truncate text-sm">
                      {track.artist.name}
                    </p>
                    <p className="text-xs text-gray-500">{track.album.title}</p>
                  </div>

                  <div className="text-gray-500 text-sm font-medium shrink-0">
                    {Math.floor(track.duration / 60)}:
                    {String(track.duration % 60).padStart(2, "0")}
                  </div>
                </button>
              ))}

              {searchLoading && (
                <div className="text-center py-12">
                  <div className="inline-block">
                    <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-gray-400">
                      Mencari lagu yang sempurna...
                    </p>
                  </div>
                </div>
              )}

              {searchResults.length === 0 && !searchLoading && searchQuery && (
                <div className="text-center py-16 glassmorphism rounded-2xl border border-white/10">
                  <p className="text-5xl mb-3">🎵</p>
                  <p className="text-gray-400 text-lg font-medium">
                    Lagu "{searchQuery}" tidak ditemukan
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Coba cari dengan judul atau nama artis lain
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Step 2: Form + Live Preview */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Song Card Selected */}
              {selectedTrack && (
                <div className="glassmorphism rounded-2xl p-6 border border-white/10 hover:border-white/30 transition-all">
                  <div className="flex items-start gap-4 mb-4">
                    <img
                      src={selectedTrack.album.cover_medium}
                      alt={selectedTrack.title}
                      className="w-20 h-20 rounded-xl object-cover shadow-lg"
                    />
                    <div className="flex-1">
                      <p className="text-xs text-purple-400 font-semibold uppercase tracking-wide">
                        Lagu Pilihan
                      </p>
                      <h3 className="font-bold text-lg text-white mb-1">
                        {selectedTrack.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {selectedTrack.artist.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        Preview 30 detik ✓
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pb-4 border-b border-white/10">
                    <button
                      type="button"
                      onClick={() => setShowPreview(true)}
                      className="flex-1 px-4 py-2.5 bg-linear-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all transform hover:scale-105"
                    >
                      🎧 Putar Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setSelectedTrack(null);
                      }}
                      className="px-4 py-2.5 bg-white/5 hover:bg-white/15 text-gray-300 rounded-lg text-sm font-medium transition-all"
                    >
                      Ganti
                    </button>
                  </div>

                  {/* Background Picker */}
                  <div className="pt-4">
                    <label className="text-xs text-gray-400 font-semibold uppercase tracking-wide block mb-3">
                      🎨 Pilih Background
                    </label>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedBackground(
                            "linear-gradient(135deg,#A78BFA 0%,#60A5FA 100%)",
                          )
                        }
                        className={`w-12 h-12 rounded-xl transition-all transform hover:scale-110 border-2 ${
                          selectedBackground?.includes("#A78BFA")
                            ? "ring-2 ring-offset-2 ring-white border-white"
                            : "border-white/20 hover:border-white/40"
                        }`}
                        style={{
                          background:
                            "linear-gradient(135deg,#A78BFA 0%,#60A5FA 100%)",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedBackground(
                            "linear-gradient(135deg,#F97316 0%,#F43F5E 100%)",
                          )
                        }
                        className={`w-12 h-12 rounded-xl transition-all transform hover:scale-110 border-2 ${
                          selectedBackground?.includes("#F97316")
                            ? "ring-2 ring-offset-2 ring-white border-white"
                            : "border-white/20 hover:border-white/40"
                        }`}
                        style={{
                          background:
                            "linear-gradient(135deg,#F97316 0%,#F43F5E 100%)",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedBackground(
                            "linear-gradient(135deg,#34D399 0%,#06B6D4 100%)",
                          )
                        }
                        className={`w-12 h-12 rounded-xl transition-all transform hover:scale-110 border-2 ${
                          selectedBackground?.includes("#34D399")
                            ? "ring-2 ring-offset-2 ring-white border-white"
                            : "border-white/20 hover:border-white/40"
                        }`}
                        style={{
                          background:
                            "linear-gradient(135deg,#34D399 0%,#06B6D4 100%)",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setSelectedBackground(null)}
                        className={`w-12 h-12 rounded-xl transition-all transform hover:scale-110 border-2 ${
                          selectedBackground === null
                            ? "ring-2 ring-offset-2 ring-white border-white"
                            : "border-white/20 hover:border-white/40"
                        }`}
                        style={{
                          background:
                            "linear-gradient(135deg,#0A0A0F 0%,#1A1A2F 100%)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {showPreview && selectedTrack && (
                <Player
                  previewUrl={selectedTrack.preview}
                  songTitle={selectedTrack.title}
                  artistName={selectedTrack.artist.name}
                  coverImage={selectedTrack.album.cover_medium}
                  deezerTrackId={String(selectedTrack.id)}
                  onClose={() => setShowPreview(false)}
                  autoPlay
                />
              )}

              {/* Form Fields */}
              <div className="space-y-5">
                {/* Recipient Name */}
                <div className="fade-in">
                  <label className="block text-xs text-gray-300 font-semibold uppercase tracking-wide mb-2.5">
                    Untuk (Penerima) *
                  </label>
                  <input
                    type="text"
                    value={formData.recipient_name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        recipient_name: e.target.value,
                      })
                    }
                    placeholder="Contoh: Alexa, Reza, Clara"
                    className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none text-white placeholder-gray-600 transition-all text-base"
                    required
                  />
                </div>

                {/* Sender Name */}
                <div className="fade-in" style={{ animationDelay: "50ms" }}>
                  <label className="block text-xs text-gray-300 font-semibold uppercase tracking-wide mb-2.5">
                    Dari (Pengirim)
                  </label>
                  <input
                    type="text"
                    value={formData.sender_name}
                    onChange={(e) =>
                      setFormData({ ...formData, sender_name: e.target.value })
                    }
                    placeholder="Ketik nama atau biarkan anonim"
                    className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none text-white placeholder-gray-600 transition-all text-base"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    💡 Kosongkan untuk mengirim anonim
                  </p>
                </div>

                {/* Message */}
                <div className="fade-in" style={{ animationDelay: "100ms" }}>
                  <label className="block text-xs text-gray-300 font-semibold uppercase tracking-wide mb-2.5">
                    Pesan Spesial *
                  </label>
                  <textarea
                    value={formData.message_text}
                    onChange={(e) =>
                      setFormData({ ...formData, message_text: e.target.value })
                    }
                    rows={7}
                    placeholder="Tulis pesan dari hati... Buat momen spesial yang tak terlupakan 💕"
                    className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none text-white placeholder-gray-600 resize-none transition-all text-base leading-relaxed"
                    required
                  />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-gray-500">
                      {formData.message_text.length} karakter
                    </p>
                    {formData.message_text.length > 500 && (
                      <p className="text-xs text-amber-400">
                        💡 Pesan yang panjang lebih berkesan!
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || !selectedTrack}
                className="w-full py-4 bg-linear-to-r from-purple-500 via-blue-500 to-purple-500 text-white font-bold rounded-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 duration-300 flex items-center justify-center gap-2 text-lg fade-in"
              >
                {submitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Mengirim pesan...
                  </>
                ) : (
                  <>✨ Kirim Pesan Sekarang</>
                )}
              </button>
            </form>

            {/* Live Preview Section */}
            <div className="lg:sticky lg:top-8 lg:h-fit">
              <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-4 flex items-center gap-2">
                <span className="text-xl">👁️</span>
                Live Preview
              </div>

              {/* Preview Card */}
              <div
                className="group relative overflow-hidden rounded-2xl transition-all duration-300 border border-white/10 hover:border-white/30"
                style={
                  selectedBackground
                    ? { background: selectedBackground }
                    : { background: "rgba(255, 255, 255, 0.05)" }
                }
              >
                {/* Backdrop */}
                <div className="absolute inset-0 backdrop-blur-xl" />
                <div
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    boxShadow: "0 0 50px rgba(167, 139, 250, 0.15)",
                  }}
                />

                <div className="relative z-10 p-8 space-y-6">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-xl text-white line-clamp-1">
                        Untuk:{" "}
                        <span className="gradient-text">
                          {formData.recipient_name || "Nama penerima"}
                        </span>
                      </h3>
                      <p className="text-sm text-gray-300 mt-1">
                        Dari: {formData.sender_name || "Anonymous"}
                      </p>
                    </div>
                    <span className="text-3xl">💌</span>
                  </div>

                  {/* Message */}
                  <div className="bg-white/5 rounded-xl p-5 border border-white/10">
                    <p className="text-gray-100 text-base leading-relaxed line-clamp-5 italic">
                      "{formData.message_text || "Pesan akan muncul di sini..."}
                      "
                    </p>
                  </div>

                  {/* Song Info */}
                  {selectedTrack && (
                    <div className="flex items-center gap-4 p-4 bg-white/10 rounded-xl border border-white/10">
                      <img
                        src={selectedTrack.album.cover_medium}
                        alt={selectedTrack.title}
                        className="w-14 h-14 rounded-lg object-cover shadow-md"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-white text-sm truncate">
                          {selectedTrack.title}
                        </p>
                        <p className="text-xs text-gray-300 truncate">
                          {selectedTrack.artist.name}
                        </p>
                      </div>
                      <button className="px-3 py-2 bg-linear-to-r from-purple-500 to-blue-500 text-white rounded-lg text-xs font-medium">
                        Play
                      </button>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-white/10">
                    <span>Baru saja</span>
                    <div className="flex items-center gap-1">
                      <span>👁️</span>
                      <span>-</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className="mt-6 p-4 bg-linear-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-xl">
                <p className="text-xs text-gray-300 leading-relaxed">
                  <span className="font-semibold">✨ Tips:</span> Preview ini
                  menunjukkan persis bagaimana pesan akan terlihat. Ubah form di
                  samping untuk melihat perubahannya secara real-time!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
