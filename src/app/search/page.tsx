"use client";

import { useState } from "react";
import { Search as SearchIcon, Sparkles, Clock } from "lucide-react";
import { PageWrap, PageHeader } from "@/components/PageHeader";
import { PosterCard } from "@/components/PosterCard";
import { search, SAMPLE_QUERIES, type ParsedQuery } from "@/lib/search";
import { useStore } from "@/lib/store";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [parsed, setParsed] = useState<ParsedQuery | null>(null);
  const searchHistory = useStore((s) => s.searchHistory);
  const recordSearch = useStore((s) => s.recordSearch);

  const run = (q: string) => {
    const value = q.trim();
    setQuery(value);
    if (!value) {
      setParsed(null);
      return;
    }
    setParsed(search(value));
    recordSearch(value);
  };

  return (
    <PageWrap>
      <PageHeader
        title="AI Search"
        subtitle="Ask in plain English — “a funny movie for tonight”, “something like Interstellar”."
        icon={<SearchIcon className="h-7 w-7 text-brand" />}
      />

      <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
        <Sparkles className="h-5 w-5 shrink-0 text-brand" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run(query)}
          placeholder="Describe what you want to watch…"
          className="flex-1 bg-transparent text-base outline-none placeholder:text-white/40"
        />
        <button
          onClick={() => run(query)}
          className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white active:scale-95"
        >
          Search
        </button>
      </div>

      {!parsed && (
        <div className="mt-6 space-y-6">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/45">
              Try asking
            </p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_QUERIES.map((s) => (
                <button
                  key={s}
                  onClick={() => run(s)}
                  className="rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white/75 hover:bg-white/10"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {searchHistory.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/45">
                <Clock className="h-3.5 w-3.5" /> Recent
              </p>
              <div className="flex flex-wrap gap-2">
                {searchHistory.slice(0, 8).map((s) => (
                  <button
                    key={s}
                    onClick={() => run(s)}
                    className="rounded-full bg-white/5 px-3 py-1.5 text-sm text-white/60 hover:bg-white/10"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {parsed && (
        <div className="mt-6">
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-accent/10 px-4 py-2.5 text-sm ring-1 ring-accent/20">
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="text-white/80">{parsed.interpretation}</span>
          </div>

          {parsed.results.length === 0 ? (
            <p className="mt-8 text-center text-sm text-white/40">
              No matches — try describing it differently.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {parsed.results.map((r, i) => (
                <PosterCard key={r.movie.id} movie={r.movie} index={i} />
              ))}
            </div>
          )}
        </div>
      )}
    </PageWrap>
  );
}
