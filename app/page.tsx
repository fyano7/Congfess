import Link from "next/link";
import { Heart, Music, MessageCircle, Sparkles } from "lucide-react";
import MessageCard from "@/components/MessageCard";
import { supabase } from "@/lib/supabase";

export const revalidate = 60;

async function getRecentMessages() {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(12);

  if (error) {
    console.error("Error fetching messages:", error);
    return [];
  }

  return data || [];
}

export default async function Home() {
  const messages = await getRecentMessages();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-blue-900/20" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center space-y-8">
            <div className="inline-block animate-bounce">
              <div className="flex items-center gap-2 px-4 py-2 glassmorphism rounded-full text-sm">
                <Sparkles size={16} className="text-purple-400" />
                <span className="text-gray-300">Bagikan perasaanmu melalui musik</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold leading-tight slide-up">
                <span className="serif-heading block text-white text-6xl md:text-8xl mb-2" style={{ fontStyle: 'italic' }}>
                  a bunch of the untold words,
                </span>
                <span className="gradient-text block text-5xl md:text-7xl">
                  sent through the song
                </span>
              </h1>
              <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                Ungkapkan perasaanmu yang terpendam. Pilih lagu yang mewakili hati, tulis pesan rahasia, dan kirim ke orang spesialmu.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 justify-center pt-8">
              <Link
                href="/create"
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all transform hover:scale-105 duration-300 flex items-center gap-2"
              >
                <Music size={20} />
                Buat Pesan
              </Link>
              <Link
                href="/browse"
                className="px-8 py-4 glassmorphism text-white font-semibold rounded-xl hover:bg-white/20 transition-all transform hover:scale-105 duration-300 flex items-center gap-2"
              >
                <MessageCircle size={20} />
                Jelajahi Pesan
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 gradient-text">
            Cara Kerjanya
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Music,
                title: "Pilih Lagu",
                desc: "Browse dari 50 juta lagu di Deezer dan temukan yang sempurna untuk momen spesialmu.",
              },
              {
                icon: MessageCircle,
                title: "Tulis Pesan",
                desc: "Ekspresikan hatimu dengan kata-kata yang tulus. Pesan bisa anonim atau dengan namamu.",
              },
              {
                icon: Heart,
                title: "Bagikan",
                desc: "Kirim ke orang terdekat mereka akan merasakan pesan dan musik spesial darimu.",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="group glassmorphism p-8 rounded-2xl hover:bg-white/15 transition-all duration-300 hover:shadow-lg"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="mb-4 w-12 h-12 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <feature.icon className="text-purple-400" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Messages Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3 gradient-text">
              Pesan Terbaru
            </h2>
            <p className="text-gray-400 text-lg">
              Lihat pesan-pesan indah yang baru saja bagikan oleh keluarga besar kami
            </p>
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

          {messages.length === 0 && (
            <div className="text-center py-16 glassmorphism rounded-2xl">
              <p className="text-5xl mb-4">🎵</p>
              <p className="text-gray-400 text-lg">Belum ada pesan. Jadilah yang pertama!</p>
              <Link
                href="/create"
                className="mt-6 inline-block px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Buat Pesan Pertama
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
