"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { PageWrap, PageHeader } from "@/components/PageHeader";
import { PosterCard } from "@/components/PosterCard";
import {
  MOVIES,
  ALL_GENRES,
  ALL_COUNTRIES,
  ALL_LANGUAGES,
  ALL_CATEGORIES,
  ALL_AGE_RATINGS,
} from "@/lib/movies";
import { cn } from "@/lib/utils";

const DURATIONS = [
  { id: "any", label: "Any length", test: () => true },
  { id: "short", label: "< 40 min", test: (m: number) => m < 40 },
  { id: "medium", label: "40–120 min", test: (m: number) => m >= 40 && m <= 120 },
  { id: "long", label: "> 120 min", test: (m: number) => m > 120 },
];

const YEARS = [
  { id: "any", label: "Any year", test: () => true },
  { id: "2020s", label: "2020s", test: (y: number) => y >= 2020 },
  { id: "2010s", label: "2010s", test: (y: number) => y >= 2010 && y < 2020 },
  { id: "older", label: "Before 2010", test: (y: number) => y < 2010 },
];

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-medium transition active:scale-95",
        active
          ? "border-brand bg-brand/20 text-white"
          : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10"
      )}
    >
      {label}
    </button>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/45">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export default function FiltersPage() {
  const [genre, setGenre] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [language, setLanguage] = useState<string | null>(null);
  const [age, setAge] = useState<string | null>(null);
  const [duration, setDuration] = useState("any");
  const [year, setYear] = useState("any");
  const [minRating, setMinRating] = useState(0);
  const [partner, setPartner] = useState<string | null>(null);

  const partners = useMemo(
    () => Array.from(new Set(MOVIES.flatMap((m) => m.partners))).sort(),
    []
  );

  const results = useMemo(() => {
    const dur = DURATIONS.find((d) => d.id === duration)!;
    const yr = YEARS.find((y) => y.id === year)!;
    return MOVIES.filter(
      (m) =>
        (!genre || m.genres.includes(genre)) &&
        (!category || m.category === category) &&
        (!country || m.country === country) &&
        (!language || m.languages.includes(language)) &&
        (!age || m.ageRating === age) &&
        (!partner || m.partners.includes(partner)) &&
        dur.test(m.runtime) &&
        yr.test(m.year) &&
        m.rating >= minRating
    ).sort((a, b) => b.rating - a.rating);
  }, [genre, category, country, language, age, duration, year, minRating, partner]);

  const activeCount = [genre, category, country, language, age, partner].filter(
    Boolean
  ).length + (duration !== "any" ? 1 : 0) + (year !== "any" ? 1 : 0) + (minRating > 0 ? 1 : 0);

  const reset = () => {
    setGenre(null);
    setCategory(null);
    setCountry(null);
    setLanguage(null);
    setAge(null);
    setPartner(null);
    setDuration("any");
    setYear("any");
    setMinRating(0);
  };

  return (
    <PageWrap>
      <PageHeader
        title="Filters"
        subtitle="Dial in exactly what you're in the mood to watch."
        icon={<SlidersHorizontal className="h-7 w-7 text-brand" />}
      />

      <div className="glass rounded-3xl p-5">
        <Group title="Type">
          {ALL_CATEGORIES.map((c) => (
            <Chip key={c} label={c} active={category === c} onClick={() => setCategory(category === c ? null : c)} />
          ))}
        </Group>
        <Group title="Genre">
          {ALL_GENRES.map((g) => (
            <Chip key={g} label={g} active={genre === g} onClick={() => setGenre(genre === g ? null : g)} />
          ))}
        </Group>
        <Group title="Country">
          {ALL_COUNTRIES.map((c) => (
            <Chip key={c} label={c} active={country === c} onClick={() => setCountry(country === c ? null : c)} />
          ))}
        </Group>
        <Group title="Language">
          {ALL_LANGUAGES.map((l) => (
            <Chip key={l} label={l} active={language === l} onClick={() => setLanguage(language === l ? null : l)} />
          ))}
        </Group>
        <Group title="Duration">
          {DURATIONS.map((d) => (
            <Chip key={d.id} label={d.label} active={duration === d.id} onClick={() => setDuration(d.id)} />
          ))}
        </Group>
        <Group title="Release year">
          {YEARS.map((y) => (
            <Chip key={y.id} label={y.label} active={year === y.id} onClick={() => setYear(y.id)} />
          ))}
        </Group>
        <Group title="Age rating">
          {ALL_AGE_RATINGS.map((a) => (
            <Chip key={a} label={a} active={age === a} onClick={() => setAge(age === a ? null : a)} />
          ))}
        </Group>
        <Group title="Streaming availability">
          {partners.map((p) => (
            <Chip key={p} label={p} active={partner === p} onClick={() => setPartner(partner === p ? null : p)} />
          ))}
        </Group>

        <div className="mb-1">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/45">
            Minimum rating · {minRating.toFixed(1)}
          </p>
          <input
            type="range"
            min={0}
            max={9.5}
            step={0.5}
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="w-full accent-brand"
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm text-white/60">
          <span className="font-bold text-white">{results.length}</span> titles
          {activeCount > 0 && ` · ${activeCount} filters`}
        </p>
        {activeCount > 0 && (
          <button
            onClick={reset}
            className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/80 hover:bg-white/15"
          >
            <X className="h-4 w-4" /> Clear all
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {results.map((m, i) => (
          <PosterCard key={m.id} movie={m} index={i} />
        ))}
      </div>
      {results.length === 0 && (
        <p className="mt-10 text-center text-sm text-white/40">
          No titles match these filters. Try loosening a few.
        </p>
      )}
    </PageWrap>
  );
}
