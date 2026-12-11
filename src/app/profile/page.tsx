"use client";

import { useMemo, useState } from "react";
import { Bookmark, Heart, Clock, ListVideo, Sparkles } from "lucide-react";
import { PageWrap } from "@/components/PageHeader";
import { PosterCard } from "@/components/PosterCard";
import { getMovie } from "@/lib/movies";
import { useStore } from "@/lib/store";
import { moodLabel, moodEmoji } from "@/lib/mood";
import { cn } from "@/lib/utils";
import type { Movie } from "@/lib/types";

const TABS = [
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "liked", label: "Liked", icon: Heart },
  { id: "history", label: "History", icon: Clock },
  { id: "lists", label: "Watchlists", icon: ListVideo },
] as const;

function topKeys(map: Record<string, number>, n: number): string[] {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k]) => k);
}

export default function ProfilePage() {
  const store = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("saved");

  const favGenres = useMemo(() => topKeys(store.signals.genres, 4), [store.signals]);
  const favMovies = useMemo(
    () =>
      [...store.liked, ...store.saved]
        .filter((v, i, a) => a.indexOf(v) === i)
        .map(getMovie)
        .filter((m): m is Movie => Boolean(m))
        .slice(0, 4),
    [store.liked, store.saved]
  );

  const list = (): Movie[] => {
    const ids =
      tab === "saved"
        ? store.saved
        : tab === "liked"
        ? store.liked
        : tab === "history"
        ? store.history
        : [];
    return ids.map(getMovie).filter((m): m is Movie => Boolean(m));
  };

  const stats = [
    { label: "Watched", value: store.completed.length + store.history.length },
    { label: "Liked", value: store.liked.length },
    { label: "Saved", value: store.saved.length },
    { label: "Following", value: store.following.length },
  ];

  return (
    <PageWrap>
      {/* Header */}
      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-brand to-accent font-display text-3xl font-black ring-4 ring-white/10">
          YOU
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-black">@you</h1>
          <p className="text-sm text-white/60">
            Professional trailer scroller · always one more swipe
          </p>
          <div className="mt-2 flex justify-center gap-5 text-sm sm:justify-start">
            <span>
              <b>128</b> <span className="text-white/50">followers</span>
            </span>
            <span>
              <b>{store.following.length}</b>{" "}
              <span className="text-white/50">following</span>
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className="glass rounded-2xl py-3 text-center"
          >
            <p className="text-2xl font-black">{s.value}</p>
            <p className="text-[11px] uppercase tracking-wide text-white/45">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* Taste profile */}
      {favGenres.length > 0 && (
        <div className="mt-6 rounded-3xl bg-gradient-to-br from-brand/15 to-accent/15 p-5 ring-1 ring-white/10">
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-brand" /> Your taste profile
          </p>
          <p className="mt-1 text-xs text-white/55">
            Learned from everything you like, save, and finish.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {favGenres.map((g) => (
              <span
                key={g}
                className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold"
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Favorite movies */}
      {favMovies.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-lg font-bold">Favorite titles</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {favMovies.map((m, i) => (
              <PosterCard key={m.id} movie={m} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* Mood history */}
      {store.moodHistory.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-lg font-bold">Mood history</h2>
          <div className="flex flex-wrap gap-2">
            {store.moodHistory.slice(0, 10).map((m, i) => (
              <span
                key={i}
                className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-white/70"
              >
                {m.current && `${moodEmoji(m.current)} ${moodLabel(m.current)}`}
                {m.current && m.desired && " → "}
                {m.desired && `${moodEmoji(m.desired)} ${moodLabel(m.desired)}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Library tabs */}
      <div className="mt-8">
        <div className="mb-4 flex gap-2 border-b border-white/10">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                "flex items-center gap-1.5 border-b-2 px-3 pb-2 text-sm font-semibold transition",
                tab === id
                  ? "border-brand text-white"
                  : "border-transparent text-white/50 hover:text-white/80"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === "lists" ? (
          <div className="space-y-3">
            {store.watchlists.map((w) => (
              <div key={w.id} className="glass rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">
                    {w.name}{" "}
                    <span className="ml-1 text-xs font-normal text-white/50">
                      {w.isPrivate ? "🔒 Private" : "🌐 Public"} · {w.movieIds.length}
                    </span>
                  </h3>
                </div>
                {w.movieIds.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {w.movieIds
                      .map(getMovie)
                      .filter((m): m is Movie => Boolean(m))
                      .map((m, i) => (
                        <PosterCard key={m.id} movie={m} index={i} />
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : list().length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {list().map((m, i) => (
              <PosterCard key={m.id} movie={m} index={i} />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-white/40">
            Nothing here yet — start swiping the feed to fill it up.
          </p>
        )}
      </div>
    </PageWrap>
  );
}
