"use client";

import { useEffect, useRef, useState } from "react";

// Load the YouTube IFrame API once. Using the real API (not raw postMessage)
// makes mute/unMute reliable on the very first tap — postMessage commands sent
// before YT's message channel is ready get silently dropped.
let apiPromise: Promise<typeof window.YT> | null = null;
function loadYouTubeApi(): Promise<typeof window.YT> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT);
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    });
  }
  return apiPromise;
}

export function TrailerPlayer({
  youtubeId,
  active,
  muted,
  paused,
}: {
  youtubeId?: string;
  active: boolean;
  muted: boolean;
  paused: boolean;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const [ready, setReady] = useState(false);

  // Keep the player mounted briefly after leaving so scroll-back is instant.
  const [mount, setMount] = useState(active);
  useEffect(() => {
    if (active) setMount(true);
    else {
      const t = setTimeout(() => setMount(false), 500);
      return () => clearTimeout(t);
    }
  }, [active]);

  // Create / destroy the player.
  useEffect(() => {
    if (!mount || !youtubeId || !wrapperRef.current) return;
    let destroyed = false;
    let player: YT.Player | null = null;

    // YT.Player REPLACES its target node with an iframe. Create the target
    // imperatively so React never tries to reconcile the replaced node.
    const host = document.createElement("div");
    host.style.width = "100%";
    host.style.height = "100%";
    wrapperRef.current.appendChild(host);

    loadYouTubeApi().then((YT) => {
      if (destroyed) return;
      player = new YT.Player(host, {
        videoId: youtubeId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          loop: 1,
          playlist: youtubeId,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
        },
        events: {
          onReady: (e) => {
            playerRef.current = e.target;
            if (muted) e.target.mute();
            else {
              e.target.unMute();
              e.target.setVolume(100);
            }
            e.target.playVideo();
            setReady(true);
          },
          onStateChange: (e) => {
            // Guarantee looping for a single video.
            if (e.data === YT.PlayerState.ENDED) {
              e.target.seekTo(0, true);
              e.target.playVideo();
            }
          },
        },
      });
    });

    return () => {
      destroyed = true;
      setReady(false);
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* already gone */
      }
    };
  }, [mount, youtubeId]);

  // React to mute toggles — one tap, reliable.
  useEffect(() => {
    const p = playerRef.current;
    if (!p || !ready) return;
    if (muted) p.mute();
    else {
      p.unMute();
      p.setVolume(100);
    }
  }, [muted, ready]);

  // Play only when the card is active AND the user hasn't paused it.
  useEffect(() => {
    const p = playerRef.current;
    if (!p || !ready) return;
    if (active && !paused) p.playVideo();
    else p.pauseVideo();
  }, [active, paused, ready]);

  if (!youtubeId || !mount) return null;

  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]">
      {/* Cover the card: 16:9 video scaled to fill the portrait frame, sized in
          CONTAINER units (cqw/cqh) — relative to the card, not the viewport, so
          it fills edge-to-edge without the desktop over-zoom. The real still
          poster sits behind it, so there's no fade gate to get stuck on. */}
      <div
        ref={wrapperRef}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}
