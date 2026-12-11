import { MOVIES, getMovie } from "./movies";
import type { Movie } from "./types";

// A lightweight, explainable natural-language search — a stand-in for an LLM
// endpoint. Parses intent (genre, mood, runtime, similarity, category) from
// plain English and ranks the catalog accordingly.
export interface SearchResult {
  movie: Movie;
  score: number;
}

export interface ParsedQuery {
  interpretation: string;
  results: SearchResult[];
}

const GENRE_WORDS: Record<string, string[]> = {
  Comedy: ["funny", "comedy", "laugh", "hilarious", "lighthearted"],
  Horror: ["horror", "scary", "terrifying", "creepy", "frightening"],
  Romance: ["romance", "romantic", "love", "date night"],
  "Sci-Fi": ["sci-fi", "scifi", "science fiction", "space", "futuristic"],
  Thriller: ["thriller", "suspense", "tense", "edge of my seat"],
  Drama: ["drama", "emotional", "moving", "serious"],
  Action: ["action", "adrenaline", "explosive", "fight"],
  Animation: ["animated", "animation", "cartoon", "anime"],
  Documentary: ["documentary", "true story", "real story", "nonfiction"],
  Music: ["music", "musical", "song"],
  Fantasy: ["fantasy", "magical", "magic"],
};

const MOOD_WORDS: Record<string, string[]> = {
  motivated: ["inspiring", "inspired", "motivating", "motivated", "uplifting"],
  cry: ["cry", "sad", "tearjerker", "heartbreaking", "emotional"],
  laugh: ["laugh", "funny", "cheer me up", "feel good", "feel-good"],
  amazed: ["mind-blowing", "amazing", "mind bending", "wow"],
  relax: ["relax", "chill", "cozy", "calm", "unwind"],
  scared: ["scary", "scared", "spooky", "horror"],
  "fall-in-love": ["romantic", "romance", "love story"],
};

export function search(rawQuery: string): ParsedQuery {
  const q = rawQuery.toLowerCase().trim();
  if (!q) return { interpretation: "", results: [] };
  const notes: string[] = [];

  // "like X" / "similar to X"
  const likeMatch = q.match(/(?:like|similar to|reminds me of)\s+(.+?)(?:\.|,|$| under| that| but)/);
  let anchor: Movie | undefined;
  if (likeMatch) {
    const name = likeMatch[1].trim();
    anchor =
      MOVIES.find((m) => m.title.toLowerCase().includes(name)) ||
      MOVIES.find((m) => name.includes(m.title.toLowerCase().split(":")[0]));
    if (anchor) notes.push(`similar to ${anchor.title}`);
  }

  // runtime "under N hours / minutes"
  let maxRuntime = Infinity;
  const hourMatch = q.match(/under\s+(\d+(?:\.\d+)?)\s*hour/);
  const minMatch = q.match(/under\s+(\d+)\s*min/);
  if (hourMatch) {
    maxRuntime = parseFloat(hourMatch[1]) * 60;
    notes.push(`under ${hourMatch[1]}h`);
  } else if (minMatch) {
    maxRuntime = parseInt(minMatch[1], 10);
    notes.push(`under ${minMatch[1]}m`);
  }

  const genres = Object.entries(GENRE_WORDS)
    .filter(([, words]) => words.some((w) => q.includes(w)))
    .map(([g]) => g);
  if (genres.length) notes.push(genres.join(" + ").toLowerCase());

  const moods = Object.entries(MOOD_WORDS)
    .filter(([, words]) => words.some((w) => q.includes(w)))
    .map(([m]) => m);

  const results: SearchResult[] = MOVIES.filter((m) => m.runtime <= maxRuntime)
    .map((m) => {
      let score = 0;
      // direct title / person / tag text match
      if (m.title.toLowerCase().includes(q)) score += 20;
      genres.forEach((g) => {
        if (m.genres.includes(g)) score += 6;
      });
      moods.forEach((mo) => {
        if (m.moodDelivers.includes(mo)) score += 5;
        if (m.moodFit.includes(mo)) score += 2;
      });
      m.tags.forEach((t) => {
        if (q.includes(t.replace("-", " "))) score += 3;
      });
      if (anchor && anchor.id !== m.id) {
        const go = m.genres.filter((g) => anchor!.genres.includes(g)).length;
        const to = m.tags.filter((t) => anchor!.tags.includes(t)).length;
        score += go * 4 + to * 2;
        if (anchor.similar.includes(m.id)) score += 8;
      }
      // token fallback
      q.split(/\s+/).forEach((tok) => {
        if (tok.length > 3) {
          if (m.title.toLowerCase().includes(tok)) score += 4;
          if (m.description.toLowerCase().includes(tok)) score += 1;
          if (m.genres.some((g) => g.toLowerCase().includes(tok))) score += 2;
        }
      });
      // quality tiebreaker
      score += m.rating * 0.2;
      return { movie: m, score };
    })
    .filter((r) => r.score > 0.6)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  const interpretation =
    notes.length > 0
      ? `Looking for ${notes.join(", ")}`
      : `Best matches for “${rawQuery}”`;

  return { interpretation, results };
}

export const SAMPLE_QUERIES = [
  "Recommend a funny movie for tonight",
  "I want something like Interstellar",
  "Best horror movie under 2 hours",
  "Something inspiring to feel motivated",
  "A cozy animated film to relax",
];

export function resolveSimilarIds(ids: string[]): Movie[] {
  return ids.map(getMovie).filter((m): m is Movie => Boolean(m));
}
