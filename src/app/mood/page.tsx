"use client";

import { useMemo, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { PageWrap, PageHeader } from "@/components/PageHeader";
import { PosterCard } from "@/components/PosterCard";
import { CURRENT_MOODS, DESIRED_MOODS, moodRecipe, moodLabel, moodEmoji } from "@/lib/mood";
import { rankFeed } from "@/lib/recommend";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function MoodGrid({
  options,
  selected,
  onSelect,
}: {
  options: { id: string; emoji: string; label: string }[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((m) => {
        const on = selected === m.id;
        return (
          <button
            key={m.id}
            onClick={() => onSelect(m.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition active:scale-95",
              on
                ? "border-brand bg-brand/20 text-white shadow-[0_0_20px_-4px] shadow-brand/60"
                : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
            )}
          >
            <span className="text-base">{m.emoji}</span>
            {m.label}
          </button>
        );
      })}
    </div>
  );
}

export default function MoodPage() {
  const [current, setCurrent] = useState<string | null>(null);
  const [desired, setDesired] = useState<string | null>(null);
  const recordMood = useStore((s) => s.recordMood);
  const signals = useStore((s) => s.signals);

  const results = useMemo(() => {
    if (!current && !desired) return [];
    return rankFeed({ signals, currentMood: current, desiredMood: desired })
      .filter((r) => {
        const m = r.movie;
        return (
          (!current || m.moodFit.includes(current)) ||
          (!desired || m.moodDelivers.includes(desired))
        );
      })
      .slice(0, 8);
  }, [current, desired, signals]);

  const commit = (c: string | null, d: string | null) => {
    if (c || d) recordMood(c, d);
  };

  return (
    <PageWrap>
      <PageHeader
        title="Mood Discovery"
        subtitle="Find movies based on how you feel and how you want to feel."
        icon={<Sparkles className="h-7 w-7 text-brand" />}
      />

      <section className="glass rounded-3xl p-5">
        <p className="mb-3 text-sm font-bold text-white/90">
          How are you feeling right now?
        </p>
        <MoodGrid
          options={CURRENT_MOODS}
          selected={current}
          onSelect={(id) => {
            const next = current === id ? null : id;
            setCurrent(next);
            commit(next, desired);
          }}
        />
      </section>

      <div className="my-4 flex items-center justify-center gap-3 text-white/40">
        <span className="h-px flex-1 bg-white/10" />
        <ArrowRight className="h-4 w-4 rotate-90" />
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <section className="glass rounded-3xl p-5">
        <p className="mb-3 text-sm font-bold text-white/90">
          How do you want to feel after watching?
        </p>
        <MoodGrid
          options={DESIRED_MOODS}
          selected={desired}
          onSelect={(id) => {
            const next = desired === id ? null : id;
            setDesired(next);
            commit(current, next);
          }}
        />
      </section>

      {/* Recipe */}
      {(current || desired) && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-br from-brand/20 to-accent/20 p-6 text-center ring-1 ring-white/10">
          <div className="flex items-center gap-3 text-lg font-bold">
            {current && (
              <span className="rounded-2xl bg-black/30 px-4 py-2">
                {moodEmoji(current)} {moodLabel(current)}
              </span>
            )}
            {current && desired && <ArrowRight className="h-5 w-5 text-brand" />}
            {desired && (
              <span className="rounded-2xl bg-black/30 px-4 py-2">
                {moodEmoji(desired)} {moodLabel(desired)}
              </span>
            )}
          </div>
          <p className="max-w-md text-sm text-white/80">
            {moodRecipe(current, desired)}
          </p>
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-lg font-bold">Your mood matches</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((r, i) => (
              <PosterCard
                key={r.movie.id}
                movie={r.movie}
                index={i}
                reason={r.reasons[0]}
              />
            ))}
          </div>
        </div>
      )}

      {!current && !desired && (
        <p className="mt-10 text-center text-sm text-white/40">
          Pick a mood above to unlock personalized picks.
        </p>
      )}
    </PageWrap>
  );
}
