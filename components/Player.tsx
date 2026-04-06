"use client";

import { useState, useRef, useEffect } from "react";
import { Pause, Play, X } from "lucide-react";

interface PlayerProps {
  previewUrl: string | null;
  songTitle: string;
  artistName: string;
  coverImage?: string;
  deezerTrackId?: string | null;
  onClose?: () => void;
  autoPlay?: boolean;
}

export default function Player({
  previewUrl,
  songTitle,
  artistName,
  coverImage,
  deezerTrackId,
  onClose,
  autoPlay = false,
}: PlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const triedFreshRef = useRef(false);
  const [effectivePreview, setEffectivePreview] = useState<string | null>(previewUrl);

  useEffect(() => {
    // If there is no preview at all, show error
    if (!previewUrl && !deezerTrackId) {
      setError(true);
      setErrorMessage("Preview tidak tersedia untuk lagu ini.");
      return;
    }

    // If deezerTrackId is present, proactively fetch a fresh preview URL
    let cancelled = false;
    const fetchFresh = async () => {
      if (deezerTrackId) {
        try {
          const res = await fetch(`/api/deezer/track?id=${encodeURIComponent(deezerTrackId)}`);
          if (res.ok) {
            const data = await res.json();
            if (!cancelled && data && data.preview) {
              setEffectivePreview(data.preview as string);
            }
          }
        } catch (e) {
          console.warn("Failed to prefetch fresh preview:", e);
        }
      }
    };

    // Start fetching fresh preview but still allow using provided previewUrl until fresh arrives
    fetchFresh();

    const setupAudio = (shouldAutoplay = false) => {
      // Pause any other player instance playing in the page to avoid stacked audio
      try {
        const prev = (window as any).__CONGFESS_AUDIO as HTMLAudioElement | null;
        if (prev && prev !== audioRef.current) {
          try {
            prev.pause();
          } catch {}
          (window as any).__CONGFESS_AUDIO = null;
        }
      } catch {}
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch {}
        audioRef.current = null;
      }

      audioRef.current = new Audio();
      try {
        audioRef.current.crossOrigin = "anonymous";
      } catch (e) {}
      // assign src after crossOrigin so the browser applies CORS correctly
      // Use effectivePreview (fresh if available) or fallback to previewUrl
      const srcToUse = effectivePreview || previewUrl || "";
      audioRef.current.src = srcToUse;
      try {
        audioRef.current.load();
      } catch (e) {}

      audioRef.current.addEventListener("timeupdate", () => {
        if (audioRef.current) {
          const progress = (audioRef.current.currentTime / 30) * 100;
          setProgress(progress);
        }
      });

      audioRef.current.addEventListener("ended", () => {
        setIsPlaying(false);
        setProgress(0);
      });

      audioRef.current.addEventListener("error", async () => {
        const me = audioRef.current?.error as MediaError | null;
        let msg = "Terjadi kesalahan pemutaran audio.";
        if (me) {
          switch (me.code) {
            case 1:
              msg = "Media gagal dimuat (abort).";
              break;
            case 2:
              msg = "Kesalahan jaringan saat mengambil file audio.";
              break;
            case 3:
              msg = "File audio tidak bisa didekode (decode error).";
              break;
            case 4:
              msg = "Sumber audio tidak didukung (CORS atau format).";
              break;
            default:
              msg = "Kesalahan audio tidak diketahui.";
          }
        }
        console.error("Audio element error:", me, audioRef.current?.src);

        // If we have a deezerTrackId and haven't tried fetching a fresh preview,
        // attempt to get a fresh preview URL from our track API and try again.
        if (deezerTrackId && !triedFreshRef.current) {
          triedFreshRef.current = true;
          try {
            const res = await fetch(`/api/deezer/track?id=${encodeURIComponent(deezerTrackId)}`);
            if (res.ok) {
              const data = await res.json();
              if (data && data.preview) {
                const fresh = data.preview as string;
                try {
                  // replace src and attempt to play fresh preview
                  if (audioRef.current) {
                    try {
                      audioRef.current.pause();
                    } catch {}
                    audioRef.current.src = fresh;
                    try {
                      audioRef.current.load();
                    } catch {}
                    await audioRef.current.play();
                    setIsPlaying(true);
                    setError(false);
                    setErrorMessage(null);
                    return;
                  }
                } catch (e) {
                  console.warn("Playing fresh preview failed:", e);
                }
              }
            }
          } catch (e) {
            console.warn("Failed to fetch fresh preview:", e);
          }
        }

        setErrorMessage(msg + (me ? ` (code ${me.code})` : ""));
        setError(true);
      });

      if (shouldAutoplay) {
        audioRef.current
          .play()
          .then(() => {
            // register as current global audio so other players stop
            try {
              (window as any).__CONGFESS_AUDIO = audioRef.current;
            } catch {}
          })
          .catch((err) => {
            console.info("Autoplay prevented or failed:", err);
            setAutoplayBlocked(true);
          });
      }
    };

    setupAudio(autoPlay);

    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch {}
        // clear global reference if this component owned it
        try {
          if ((window as any).__CONGFESS_AUDIO === audioRef.current) {
            (window as any).__CONGFESS_AUDIO = null;
          }
        } catch {}
        audioRef.current = null;
      }
      cancelled = true;
    };
  }, [previewUrl, autoPlay, effectivePreview, deezerTrackId]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      // Always try to play, even if there was a previous error
      setError(false);
      setErrorMessage(null);
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.error("Play failed:", err, audioRef.current?.error);
          setErrorMessage(err?.message || String(err) || "Gagal memulai pemutaran");
          setError(true);
        });
    }
  };

  // Ensure global audio is set when play starts and pause others
  useEffect(() => {
    if (isPlaying && audioRef.current) {
      try {
        const prev = (window as any).__CONGFESS_AUDIO as HTMLAudioElement | null;
        if (prev && prev !== audioRef.current) {
          try {
            prev.pause();
          } catch {}
        }
        (window as any).__CONGFESS_AUDIO = audioRef.current;
      } catch {}
    }
  }, [isPlaying]);

  const retryPlay = () => {
    setError(false);
    setErrorMessage(null);
    setAutoplayBlocked(false);
    setIsPlaying(false);
    setProgress(0);

    if (!previewUrl) return;

    if (audioRef.current) {
      try {
        audioRef.current.pause();
      } catch {}
      audioRef.current = null;
    }

    // First try original preview URL
    const attemptPlay = (urlToTry: string, isProxy: boolean) => {
      return new Promise<void>((resolve, reject) => {
        if (audioRef.current) {
          try {
            audioRef.current.pause();
          } catch {}
          audioRef.current = null;
        }

        audioRef.current = new Audio();
        try {
          audioRef.current.crossOrigin = "anonymous";
        } catch {}
        audioRef.current.src = urlToTry;
        try {
          audioRef.current.load();
        } catch {}

        // Setup event listeners
        const timeUpdateListener = () => {
          if (audioRef.current) {
            const progress = (audioRef.current.currentTime / 30) * 100;
            setProgress(progress);
          }
        };

        const endedListener = () => {
          setIsPlaying(false);
          setProgress(0);
        };

        const errorListener = () => {
          const me = audioRef.current?.error as MediaError | null;
          let msg = "Terjadi kesalahan pemutaran audio.";
          if (me) {
            switch (me.code) {
              case 1:
                msg = "Media gagal dimuat (abort).";
                break;
              case 2:
                msg = "Kesalahan jaringan saat mengambil file audio.";
                break;
              case 3:
                msg = "File audio tidak bisa didekode (decode error).";
                break;
              case 4:
                msg = "Sumber audio tidak didukung (CORS atau format).";
                break;
              default:
                msg = "Kesalahan audio tidak diketahui.";
            }
          }
          console.error("Audio element error:", me, audioRef.current?.src);
          reject(new Error(msg + (me ? ` (code ${me.code})` : "")));
        };

        if (audioRef.current) {
          audioRef.current.addEventListener("timeupdate", timeUpdateListener);
          audioRef.current.addEventListener("ended", endedListener);
          audioRef.current.addEventListener("error", errorListener);

          audioRef.current
            .play()
            .then(() => {
              setIsPlaying(true);
              resolve();
            })
            .catch((err) => {
              console.error(`Play failed (${isProxy ? "proxy" : "original"}):`, err);
              reject(err);
            });
        }
      });
    };

    // Try original preview URL first
    attemptPlay(previewUrl, false)
      .then(() => {
        console.log("✅ Original preview URL played successfully");
      })
      .catch((err) => {
        console.warn("Original URL failed, trying proxy...");
        // Try proxy as fallback
        const proxyUrl = `/api/deezer/proxy?url=${encodeURIComponent(previewUrl)}`;
        attemptPlay(proxyUrl, true)
          .then(() => {
            console.log("✅ Proxy URL played successfully");
          })
          .catch(async (err2) => {
            console.warn("Proxy failed. If deezerTrackId provided, try fetching fresh preview...");
            // If we have deezerTrackId, request fresh preview from our API
            if (deezerTrackId) {
              try {
                const tr = await fetch(`/api/deezer/track?id=${encodeURIComponent(deezerTrackId)}`);
                const data = await tr.json();
                if (data && data.preview) {
                  const fresh = data.preview as string;
                  // Try playing fresh preview directly
                  attemptPlay(fresh, false)
                    .then(() => console.log("✅ Fresh preview played"))
                    .catch((err3) => {
                      // try proxying fresh preview
                      const proxyFresh = `/api/deezer/proxy?url=${encodeURIComponent(fresh)}`;
                      attemptPlay(proxyFresh, true)
                        .then(() => console.log("✅ Proxy fresh preview played"))
                        .catch((err4) => {
                          console.error("All attempts failed:", err4);
                          setError(true);
                          setErrorMessage(
                            err4?.message || String(err4) || "Gagal memutar preview (semua percobaan)"
                          );
                        });
                    });
                  return;
                }
              } catch (e) {
                console.warn("Failed to fetch fresh preview:", e);
              }
            }

            console.error("Both original and proxy failed:", err2);
            setError(true);
            setErrorMessage(
              err2?.message || String(err2) || "Gagal memutar preview (original & proxy)"
            );
          });
      });
  };

  if (!previewUrl || error) {
    return (
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-md px-4 z-50">
        <div className="glassmorphism rounded-2xl p-4 border border-red-500/20">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-red-500/20 rounded-lg flex items-center justify-center">
              <span className="text-2xl">⚠️</span>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-white">
                {previewUrl ? "Gagal Memutar" : "Preview Tidak Tersedia"}
              </h4>
              <p className="text-sm text-gray-400">
                {previewUrl
                    ? errorMessage || "Terjadi kesalahan saat memutar audio."
                    : "Lagu ini tidak memiliki preview"}
              </p>
              {autoplayBlocked && (
                <p className="text-xs text-gray-500 mt-2">
                  Browser mencegah autoplay — tekan tombol play untuk memulai.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {previewUrl && (
                <>
                  <button
                    onClick={retryPlay}
                    className="px-3 py-2 bg-purple-500 text-white rounded-lg text-sm"
                  >
                    Coba Lagi
                  </button>
                  <button
                    onClick={() => window.open(previewUrl, "_blank")}
                    className="px-3 py-2 bg-white/5 text-white rounded-lg text-sm"
                  >
                    Buka di Tab Baru
                  </button>
                </>
              )}
                {/* If Deezer track id available, show embed fallback */}
                {deezerTrackId && (
                  <a
                    href={`https://www.deezer.com/track/${deezerTrackId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 bg-white/5 text-white rounded-lg text-sm"
                  >
                    Buka di Deezer
                  </a>
                )}
              {onClose && (
                <button
                  onClick={onClose}
                  className="w-8 h-8 bg-white/5 rounded-full"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

    // If preview failed but we have deezerTrackId, render embed player as fallback
    if (error && deezerTrackId) {
      const embedSrc = `https://www.deezer.com/plugins/player?format=classic&width=300&height=92&autoplay=false&layout=dark&type=tracks&id=${deezerTrackId}&app_id=1`;
      return (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-md px-4 z-50">
          <div className="glassmorphism rounded-2xl p-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <h4 className="font-semibold text-white">Pemutar Embed Deezer</h4>
                <p className="text-sm text-gray-400">Menggunakan fallback embed dari Deezer.</p>
              </div>
              <iframe
                title="deezer-embed"
                src={embedSrc}
                width="300"
                height="92"
                frameBorder="0"
                allowTransparency={true}
                allow="encrypted-media; clipboard-write; autoplay"
              />
              {onClose && (
                <button onClick={onClose} className="w-8 h-8 bg-white/5 rounded-full">
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-md px-4 z-50">
      <div className="glassmorphism rounded-2xl p-4">
        <div className="flex items-center gap-4">
          <div className="relative w-14 h-14 flex-shrink-0">
            <img
              src={coverImage}
              alt={songTitle}
              className="w-full h-full object-cover rounded-lg"
            />
            {isPlaying && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-white truncate">{songTitle}</h4>
            <p className="text-sm text-gray-400 truncate">{artistName}</p>
            <div className="w-full bg-gray-700 h-1 rounded-full mt-2">
              <div
                className="bg-gradient-to-r from-purple-400 to-blue-400 h-1 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <button
            onClick={togglePlay}
            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="w-8 h-8 bg-white/5 rounded-full"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
