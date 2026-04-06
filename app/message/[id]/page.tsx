"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Heart, Eye, Calendar, Edit2, Trash2 } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Player from "@/components/Player";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface Message {
  id: string;
  recipient_name: string;
  sender_name: string;
  message_text: string;
  song_title: string;
  song_artist: string;
  song_preview: string;
  song_cover: string;
  deezer_track_id?: string | null;
  created_at: string;
  views: number;
}

export default function MessageDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    recipient_name: "",
    sender_name: "",
    message_text: "",
  });

  useEffect(() => {
    if (params?.id) loadMessage();
  }, [params?.id]);

  const loadMessage = async () => {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("id", params.id)
        .single();

      if (error) throw error;

      await supabase
        .from("messages")
        .update({ views: (data.views || 0) + 1 })
        .eq("id", params.id);

      setMessage({ ...data, views: (data.views || 0) + 1 });
      setEditForm({
        recipient_name: data.recipient_name,
        sender_name: data.sender_name,
        message_text: data.message_text,
      });
    } catch (err) {
      setError("Pesan tidak ditemukan");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    setEditLoading(true);
    try {
      const res = await supabase
        .from("messages")
        .update(editForm)
        .eq("id", params.id);
      console.log('edit result', res);
      const { error } = res;

      if (error) throw error;

      // Optimistically update UI
      setMessage((prev) => (prev ? ({ ...prev, ...editForm } as Message) : prev));
      setShowEditModal(false);
      // refresh from server to be safe
      await loadMessage();
    } catch (error: any) {
      console.error('Edit exception', error);
      alert("Gagal update: " + (error.message || String(error)));
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const res = await fetch("/api/messages/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: params.id }),
      });

      const json = await res.json();
      console.log("server delete result", res.status, json);

      if (!res.ok) {
        throw new Error(json?.error || `Server returned ${res.status}`);
      }

      if (!json?.data || (Array.isArray(json.data) && json.data.length === 0)) {
        throw new Error("Hapus gagal: tidak ada baris yang terhapus (periksa permissions atau id)");
      }

      router.push("/browse?deleted=true");
    } catch (error: any) {
      console.error("Delete exception", error);
      alert("Gagal hapus: " + (error?.message || JSON.stringify(error) || String(error)));
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">Loading...</div>
    );
  if (error || !message)
    return (
      <div className="min-h-screen flex items-center justify-center">Pesan tidak ditemukan</div>
    );

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <Link href="/browse" className="flex items-center gap-2 text-gray-400">
            <ArrowLeft size={18} /> Kembali
          </Link>

          <div className="flex gap-2">
            <button
              onClick={() => setShowEditModal(true)}
              className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg flex items-center gap-2"
            >
              <Edit2 size={16} /> Edit
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg flex items-center gap-2"
            >
              <Trash2 size={16} /> Hapus
            </button>
          </div>
        </div>

        <div
          className="glassmorphism rounded-2xl p-8"
          style={message?.background ? { background: message.background } : undefined}
        >
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Untuk: {message.recipient_name}</h1>
              <p className="text-gray-400">Dari: {message.sender_name}</p>
            </div>
            <Heart className="w-6 h-6 text-red-400" />
          </div>

          <div className="bg-white/5 rounded-xl p-6 mb-6">
            <p className="text-white text-lg whitespace-pre-wrap">{message.message_text}</p>
          </div>

          <div className="mb-6">
            <h2 className="text-sm text-gray-400 mb-3">Lagu Pilihan</h2>
            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl">
              <img src={message.song_cover} alt={message.song_title} className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-white">{message.song_title}</h3>
                <p className="text-gray-400">{message.song_artist}</p>
              </div>
              {message.song_preview && (
                <button
                  onClick={() => setPlaying(!playing)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl text-white font-medium"
                >
                  {playing ? "Stop" : "Preview 30s"}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500 border-t border-white/10 pt-4">
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {format(new Date(message.created_at), "dd MMMM yyyy", { locale: id })}
            </span>
            <span className="flex items-center gap-1">
              <Eye size={14} />
              {message.views} dilihat
            </span>
          </div>
        </div>

        {playing && message.song_preview && (
          <Player
            previewUrl={message.song_preview}
            songTitle={message.song_title}
            artistName={message.song_artist}
            coverImage={message.song_cover}
            deezerTrackId={message.deezer_track_id}
            onClose={() => setPlaying(false)}
            autoPlay
          />
        )}

        {/* Edit Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="glassmorphism rounded-2xl p-6 max-w-lg w-full mx-4">
              <h2 className="text-2xl font-bold mb-4">Edit Pesan</h2>
              <div className="space-y-4">
                <input type="text" value={editForm.recipient_name} onChange={(e) => setEditForm({ ...editForm, recipient_name: e.target.value })} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg" />
                <input type="text" value={editForm.sender_name} onChange={(e) => setEditForm({ ...editForm, sender_name: e.target.value })} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg" />
                <textarea value={editForm.message_text} onChange={(e) => setEditForm({ ...editForm, message_text: e.target.value })} rows={4} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg" />
              </div>
              <div className="flex gap-3 mt-6">
                <button disabled={editLoading} onClick={handleEdit} className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg">
                  {editLoading ? "Menyimpan..." : "Simpan"}
                </button>
                <button disabled={editLoading} onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-2 bg-white/5 text-white rounded-lg">Batal</button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="glassmorphism rounded-2xl p-6 max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold mb-2">Hapus Pesan?</h2>
              <p className="text-gray-400 mb-6">Pesan akan dihapus permanen.</p>
              <div className="flex gap-3">
                <button disabled={deleteLoading} onClick={handleDelete} className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg">{deleteLoading ? "Menghapus..." : "Ya, Hapus"}</button>
                <button disabled={deleteLoading} onClick={() => setShowDeleteConfirm(false)} className="flex-1 px-4 py-2 bg-white/5 text-white rounded-lg">Batal</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
