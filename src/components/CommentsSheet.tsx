"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Send } from "lucide-react";
import type { Movie } from "@/lib/types";
import { useStore } from "@/lib/store";
import { compactNumber } from "@/lib/utils";

export function CommentsSheet({
  movie,
  open,
  onClose,
}: {
  movie: Movie | null;
  open: boolean;
  onClose: () => void;
}) {
  const comments = useStore((s) => s.comments);
  const addComment = useStore((s) => s.addComment);
  const [text, setText] = useState("");

  if (!movie) return null;
  const mine = comments.filter((c) => c.movieId === movie.id);

  const seeded = movie.reviews.map((r) => ({
    id: r.id,
    author: r.author,
    text: r.text,
    likes: Math.floor(Math.random() * 400) + 20,
  }));

  const submit = () => {
    if (!text.trim()) return;
    addComment(movie.id, text.trim());
    setText("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="glass-strong flex h-[68vh] w-full max-w-lg flex-col rounded-t-3xl"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h3 className="font-bold">
                Comments · {mine.length + seeded.length}
              </h3>
              <button onClick={onClose} aria-label="Close">
                <X className="h-5 w-5 text-white/60" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 no-scrollbar">
              {[...mine, ...seeded].map((c) => (
                <div key={c.id} className="flex gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand/70 to-accent/70 text-xs font-bold uppercase">
                    {c.author.slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white/90">
                      @{c.author}
                    </p>
                    <p className="text-sm text-white/70">{c.text}</p>
                  </div>
                  <button className="flex flex-col items-center text-white/40">
                    <Heart className="h-4 w-4" />
                    <span className="text-[10px]">{compactNumber(c.likes)}</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 border-t border-white/10 p-3">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Add a comment…"
                className="flex-1 rounded-full bg-white/10 px-4 py-2.5 text-sm outline-none placeholder:text-white/40 focus:bg-white/15"
              />
              <button
                onClick={submit}
                className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white disabled:opacity-40"
                disabled={!text.trim()}
                aria-label="Send comment"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
