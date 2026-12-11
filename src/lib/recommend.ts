import { MOVIES } from "./movies";
import type { Movie } from "./types";

interface Signals {
  genres: Record<string, number>;
  languages: Record<string, number>;
  actors: Record<string, number>;
  directors: Record<string, number>;
  categories: Record<string, number>;
  tags: Record<string, number>;
}

export interface Context {
  signals?: Signals;
  liked?: string[];
  saved?: string[];
  history?: string[];
  currentMood?: string | null;
  desiredMood?: string | null;
}

function sig(map: Record<string, number> | undefined, key: string): number {
  return map?.[key] ?? 0;
}

// Transparent scoring so the "why recommended" chips are honest.
export function scoreMovie(movie: Movie, ctx: Context): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = movie.rating * 1.4 + movie.popularityWeek * 0.05;

  const s = ctx.signals;
  if (s) {
    const g = movie.genres.reduce((a, x) => a + sig(s.genres, x), 0);
    if (g > 0) {
      score += g * 2.2;
      const top = movie.genres.slice().sort((a, b) => sig(s.genres, b) - sig(s.genres, a))[0];
      if (sig(s.genres, top) > 0) reasons.push(`More ${top}`);
    }
    const dir = sig(s.directors, movie.director);
    if (dir > 0) {
      score += dir * 3;
      reasons.push(`From ${movie.director}`);
    }
    const act = movie.cast.reduce((a, c) => a + sig(s.actors, c.name), 0);
    if (act > 0) score += act * 1.5;
    score += movie.languages.reduce((a, l) => a + sig(s.languages, l), 0) * 1.2;
    score += sig(s.categories, movie.category) * 1.4;
    score += movie.tags.reduce((a, t) => a + sig(s.tags, t), 0) * 1.1;
  }

  // Mood blending — the signature engine.
  if (ctx.currentMood && movie.moodFit.includes(ctx.currentMood)) {
    score += 6;
    reasons.push("Matches your mood");
  }
  if (ctx.desiredMood && movie.moodDelivers.includes(ctx.desiredMood)) {
    score += 8;
    reasons.push("Leaves you how you want to feel");
  }

  // Don't recommend what they've already liked/saved as strongly.
  if (ctx.liked?.includes(movie.id)) score -= 4;
  if (ctx.saved?.includes(movie.id)) score -= 2;

  // Gentle novelty: nudge down the most-recently-seen.
  const seenIdx = ctx.history?.indexOf(movie.id) ?? -1;
  if (seenIdx === 0) score -= 5;
  else if (seenIdx > 0 && seenIdx < 4) score -= 2;

  return { score, reasons: Array.from(new Set(reasons)).slice(0, 2) };
}

export interface Ranked {
  movie: Movie;
  score: number;
  reasons: string[];
}

export function rankFeed(ctx: Context, pool: Movie[] = MOVIES): Ranked[] {
  return pool
    .map((movie) => {
      const { score, reasons } = scoreMovie(movie, ctx);
      return { movie, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

export function similarTo(movie: Movie, limit = 4): Movie[] {
  const explicit = movie.similar
    .map((id) => MOVIES.find((m) => m.id === id))
    .filter((m): m is Movie => Boolean(m));

  const scored = MOVIES.filter((m) => m.id !== movie.id && !explicit.includes(m))
    .map((m) => {
      const genreOverlap = m.genres.filter((g) => movie.genres.includes(g)).length;
      const tagOverlap = m.tags.filter((t) => movie.tags.includes(t)).length;
      const sameDir = m.director === movie.director ? 2 : 0;
      return { m, s: genreOverlap * 2 + tagOverlap + sameDir };
    })
    .sort((a, b) => b.s - a.s)
    .map((x) => x.m);

  return [...explicit, ...scored].slice(0, limit);
}
