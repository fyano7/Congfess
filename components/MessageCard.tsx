"use client";

import Link from "next/link";
import { Heart, Eye, Music } from "lucide-react";
import { Message } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import { useState } from "react";
import Player from "@/components/Player";

interface MessageCardProps {
  message: Message;
}

export default function MessageCard({ message }: MessageCardProps) {
  const [showPlayer, setShowPlayer] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <Link href={`/message/${message.id}`}>
        <div
          className="group relative overflow-hidden rounded-2xl transition-all duration-300 cursor-pointer h-full"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={message.background ? { background: message.background } : { background: 'rgba(255, 255, 255, 0.05)' }}
        >
          {/* Backdrop blur */}
          <div className="absolute inset-0 backdrop-blur-lg" />
          
          {/* Border */}
          <div className="absolute inset-0 border border-white/10 group-hover:border-white/20 rounded-2xl transition-colors" />

          {/* Hover glow effect */}
          <div className={`absolute inset-0 rounded-2xl transition-all duration-300 ${isHovered ? 'shadow-xl' : 'shadow-sm'}`} style={{
            boxShadow: isHovered ? '0 0 40px rgba(167, 139, 250, 0.2)' : '0 0 10px rgba(167, 139, 250, 0.1)'
          }} />

          <div className="relative z-10 p-6 h-full flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-blue-400 group-hover:bg-clip-text transition-all duration-300 line-clamp-1">
                  Untuk: {message.recipient_name}
                </h3>
                <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors line-clamp-1">
                  Dari: {message.sender_name}
                </p>
              </div>
              <Heart className={`w-5 h-5 flex-shrink-0 transition-all duration-300 ${isHovered ? 'text-red-400 scale-110' : 'text-gray-500'}`} />
            </div>

            {/* Message text */}
            <p className="text-gray-300 text-sm leading-relaxed line-clamp-3 mb-4 flex-grow group-hover:text-gray-100 transition-colors">
              "{message.message_text}"
            </p>

            {/* Song info */}
            <div className="flex items-center gap-3 p-3 bg-white/5 group-hover:bg-white/10 rounded-lg transition-all duration-300 mb-4">
              <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden">
                {message.song_cover ? (
                  <img
                    src={message.song_cover}
                    alt={message.song_title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                    <Music className="text-white" size={20} />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white truncate">{message.song_title}</p>
                <p className="text-xs text-gray-400 truncate">{message.song_artist}</p>
              </div>

              {message.song_preview && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowPlayer(true);
                  }}
                  className="px-3 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-xs font-medium hover:shadow-lg transition-all transform hover:scale-105 flex-shrink-0"
                >
                  Play
                </button>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
              <span>{formatDistanceToNow(new Date(message.created_at), {
                addSuffix: true,
                locale: id,
              })}</span>
              <div className="flex items-center gap-1">
                <Eye size={12} />
                <span>{message.views}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>

      {showPlayer && message.song_preview && (
        <Player
          previewUrl={message.song_preview}
          songTitle={message.song_title}
          artistName={message.song_artist}
          coverImage={message.song_cover ?? undefined}
          deezerTrackId={message.deezer_track_id}
          onClose={() => setShowPlayer(false)}
          autoPlay
        />
      )}
    </>
  );
}
