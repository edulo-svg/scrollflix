"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Bookmark, Share2, Plus, Check } from "lucide-react";
import type { Movie } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn, compactNumber } from "@/lib/utils";

function RailButton({
  icon,
  label,
  active,
  activeColor,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  activeColor?: string;
  onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-0.5">
      <motion.span
        whileTap={{ scale: 0.8 }}
        className={cn("grid place-items-center drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] transition", active ? "" : "text-white")}
        style={active ? { color: activeColor } : undefined}
      >
        {icon}
      </motion.span>
      <span className="text-[10px] font-semibold text-white/90 text-shadow-cinema">
        {label}
      </span>
    </button>
  );
}

export function ActionRail({
  movie,
  onComments,
}: {
  movie: Movie;
  onComments: () => void;
}) {
  const liked = useStore((s) => s.liked.includes(movie.id));
  const saved = useStore((s) => s.saved.includes(movie.id));
  const following = useStore((s) => s.following.includes(movie.studio));
  const toggleLike = useStore((s) => s.toggleLike);
  const toggleSave = useStore((s) => s.toggleSave);
  const toggleFollow = useStore((s) => s.toggleFollow);
  const [copied, setCopied] = useState(false);
  const commentCount = useStore(
    (s) => s.comments.filter((c) => c.movieId === movie.id).length
  );

  const share = async () => {
    const url = `${location.origin}/movie/${movie.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: movie.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }
    } catch {
      /* user dismissed */
    }
  };

  return (
    <div className="flex flex-col items-center gap-3.5">
      {/* Studio / creator */}
      <button
        onClick={() => toggleFollow(movie.studio)}
        className="relative mb-0.5 flex flex-col items-center"
      >
        <span
          className="grid h-9 w-9 place-items-center rounded-full text-sm font-black ring-1 ring-white/80"
          style={{ background: `linear-gradient(135deg, ${movie.gradient[1]}, ${movie.accent})` }}
        >
          {movie.studio.slice(0, 1)}
        </span>
        <span
          className={cn(
            "absolute -bottom-1.5 grid h-4 w-4 place-items-center rounded-full text-white",
            following ? "bg-white/80 text-black" : "bg-brand"
          )}
        >
          {following ? <Check className="h-2.5 w-2.5" /> : <Plus className="h-2.5 w-2.5" />}
        </span>
      </button>

      <RailButton
        icon={<Heart className={cn("h-6 w-6", liked && "fill-current")} />}
        label={compactNumber(movie.likes + (liked ? 1 : 0))}
        active={liked}
        activeColor="#ff2d6f"
        onClick={() => toggleLike(movie.id)}
      />
      <RailButton
        icon={<MessageCircle className="h-6 w-6" />}
        label={compactNumber(movie.reviews.length + commentCount + 1240)}
        onClick={onComments}
      />
      <RailButton
        icon={<Bookmark className={cn("h-6 w-6", saved && "fill-current")} />}
        label={compactNumber(movie.saves + (saved ? 1 : 0))}
        active={saved}
        activeColor="#ffd23d"
        onClick={() => toggleSave(movie.id)}
      />
      <RailButton
        icon={<Share2 className="h-6 w-6" />}
        label={copied ? "Copied!" : "Share"}
        onClick={share}
      />
    </div>
  );
}
