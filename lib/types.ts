export interface Message {
  id: string;
  recipient_name: string;
  sender_name: string;
  message_text: string;
  song_title: string;
  song_artist: string;
  song_preview: string | null;
  song_cover: string | null;
  deezer_track_id: string;
  background?: string | null;
  created_at: string;
  views: number;
}

export interface DeezerTrack {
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
