"use client";

import { useMemo, useState } from "react";
import { TrendingUp, Flame } from "lucide-react";
import Link from "next/link";
import { PageWrap, PageHeader } from "@/components/PageHeader";
import { PosterCard } from "@/components/PosterCard";
import { Poster } from "@/components/Poster";
import { MOVIES } from "@/lib/movies";
import { compactNumber, cn } from "@/lib/utils";

const TABS = [
  { id: "today", label: "Popular today", key: "popularityDay" },
  { id: "week", label: "Popular this week", key: "popularityWeek" },
  { id: "saved", label: "Most saved", key: "saves" },
  { id: "liked", label: "Most liked", key: "likes" },
] as const;

export default function TrendingPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);

  const ranked = useMemo(
    () =>
      [...MOVIES].sort(
        (a, b) => (b[tab.key] as number) - (a[tab.key] as number)
      ),
    [tab]
  );

  const metric = (m: (typeof MOVIES)[number]) => {
    if (tab.id === "saved") return `${compactNumber(m.saves)} saves`;
    if (tab.id === "liked") return `${compactNumber(m.likes)} likes`;
    return `${m[tab.key]}° trending`;
  };

  const [hero, ...rest] = ranked;

  return (
    <PageWrap>
      <PageHeader
        title="Trending"
        subtitle="What the ScrollFlix community can't stop watching."
        icon={<TrendingUp className="h-7 w-7 text-brand" />}
      />

      <div className="mb-6 flex gap-2 overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t)}
            className={cn(
              "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition",
              tab.id === t.id
                ? "bg-white text-black"
                : "bg-white/8 text-white/65 hover:bg-white/15"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Hero #1 */}
      <Link href={`/movie/${hero.id}`} className="group mb-6 block">
        <div className="relative h-48 overflow-hidden rounded-3xl ring-1 ring-white/10 md:h-64">
          <Poster movie={hero} animate eager className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-5">
            <span className="mb-1 flex w-fit items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-bold">
              <Flame className="h-3.5 w-3.5" /> #1 {tab.label}
            </span>
            <h2 className="text-2xl font-black md:text-3xl">{hero.title}</h2>
            <p className="text-sm text-white/70">
              ⭐ {hero.rating} · {hero.year} · {metric(hero)}
            </p>
          </div>
        </div>
      </Link>

      <div className="space-y-2">
        {rest.map((m, i) => (
          <Link
            key={m.id}
            href={`/movie/${m.id}`}
            className="flex items-center gap-3 rounded-2xl bg-white/5 p-2.5 transition hover:bg-white/10"
          >
            <span className="w-6 text-center text-lg font-black text-white/40">
              {i + 2}
            </span>
            <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg">
              <Poster movie={m} className="h-full w-full" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-bold">{m.title}</h3>
              <p className="truncate text-xs text-white/50">
                {m.category} · {m.genres.slice(0, 2).join(", ")}
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-brand-soft">
              {metric(m)}
            </span>
          </Link>
        ))}
      </div>
    </PageWrap>
  );
}
