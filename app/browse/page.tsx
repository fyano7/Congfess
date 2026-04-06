"use client";

import { useState } from "react";
import { Search, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import MessageCard from "@/components/MessageCard";
import { supabase } from "@/lib/supabase";
import type { Message } from "@/lib/types";

export default function BrowsePage() {
  const [searchName, setSearchName] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const searchMessages = async () => {
    if (!searchName.trim()) return;

    setLoading(true);
    setSearched(true);

    const { data } = await supabase
      .from("messages")
      .select("*")
      .ilike("recipient_name", `%${searchName}%`)
      .order("created_at", { ascending: false });

    if (data) setMessages(data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <Link
              href="/"
              className="w-10 h-10 glassmorphism rounded-lg flex items-center justify-center hover:bg-white/20 transition-all"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold gradient-text">
                Cari Pesan Untukmu
              </h1>
              <p className="text-gray-400 mt-2">
                Temukan pesan spesial yang dikirim untuk namamu
              </p>
            </div>
          </div>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-300" />
              <div className="relative flex gap-3 glassmorphism rounded-2xl p-1 group-hover:bg-white/10 transition">
                <input
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && searchMessages()}
                  placeholder="Masukkan namamu untuk cari pesan..."
                  className="flex-1 px-6 py-4 bg-transparent outline-none text-white placeholder-gray-600 text-lg"
                />
                <button
                  onClick={searchMessages}
                  disabled={loading}
                  className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 flex items-center gap-2 font-medium"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Search size={20} />
                  )}
                  <span className="hidden sm:inline">Cari</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {searched && (
          <div className="fade-in">
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block">
                  <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Mencari pesan untuk "{searchName}"...</p>
                </div>
              </div>
            ) : messages.length > 0 ? (
              <div>
                <div className="mb-8">
                  <div className="inline-flex items-center gap-2 px-4 py-2 glassmorphism rounded-full text-sm">
                    <Sparkles size={16} className="text-purple-400" />
                    <span className="text-gray-300">
                      Ditemukan <span className="font-semibold text-white">{messages.length}</span> pesan untuk <span className="font-semibold text-purple-400">"{searchName}"</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {messages.map((message, idx) => (
                    <div
                      key={message.id}
                      className="fade-in"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <MessageCard message={message} />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="inline-block">
                  <p className="text-6xl mb-4">😢</p>
                  <h3 className="text-2xl font-semibold text-white mb-2">
                    Belum ada pesan untuk "{searchName}"
                  </h3>
                  <p className="text-gray-400 mb-8">
                    Ajak teman dan keluargamu untuk mengirim pesan spesial untukmu!
                  </p>
                  <Link
                    href="/create"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all transform hover:scale-105 font-medium"
                  >
                    <span>✨</span>
                    Buat Pesan Pertama
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State (before search) */}
        {!searched && (
          <div className="text-center py-20">
            <div className="inline-block">
              <p className="text-6xl mb-6 animate-bounce">💌</p>
              <h3 className="text-2xl font-semibold text-white mb-2">
                Cari pesan spesial untukmu
              </h3>
              <p className="text-gray-400 mb-8 max-w-md">
                Ketikkan nama kamu untuk melihat semua pesan yang telah dikirim untukmu dari orang-orang terkasih
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
