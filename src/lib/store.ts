"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getMovie } from "./movies";

export interface Comment {
  id: string;
  movieId: string;
  author: string;
  text: string;
  createdAt: number;
  likes: number;
  parentId?: string;
}

export interface Watchlist {
  id: string;
  name: string;
  isPrivate: boolean;
  movieIds: string[];
}

// A left-swiped ("skip") title, hidden from the feed until `until`.
export interface Dismissal {
  id: string;
  until: number;
}

const DAY = 24 * 60 * 60 * 1000;

interface Signals {
  genres: Record<string, number>;
  languages: Record<string, number>;
  actors: Record<string, number>;
  directors: Record<string, number>;
  categories: Record<string, number>;
  tags: Record<string, number>;
}

interface AppState {
  liked: string[];
  saved: string[];
  completed: string[];
  history: string[]; // most-recent-first, movie ids viewed
  following: string[]; // studio/creator names
  comments: Comment[];
  watchlists: Watchlist[];
  moodHistory: { current: string | null; desired: string | null; at: number }[];
  searchHistory: string[];
  dismissed: Dismissal[];
  signals: Signals;

  swipeRight: (id: string) => void;
  swipeLeft: (id: string) => void;
  clearDismissed: () => void;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;
  markCompleted: (id: string) => void;
  recordView: (id: string) => void;
  toggleFollow: (name: string) => void;
  addComment: (movieId: string, text: string, parentId?: string) => void;
  createWatchlist: (name: string, isPrivate: boolean) => string;
  addToWatchlist: (listId: string, movieId: string) => void;
  recordMood: (current: string | null, desired: string | null) => void;
  recordSearch: (q: string) => void;
}

const emptySignals = (): Signals => ({
  genres: {},
  languages: {},
  actors: {},
  directors: {},
  categories: {},
  tags: {},
});

function reinforce(signals: Signals, id: string, weight: number): Signals {
  const m = getMovie(id);
  if (!m) return signals;
  const next: Signals = {
    genres: { ...signals.genres },
    languages: { ...signals.languages },
    actors: { ...signals.actors },
    directors: { ...signals.directors },
    categories: { ...signals.categories },
    tags: { ...signals.tags },
  };
  m.genres.forEach((g) => (next.genres[g] = (next.genres[g] ?? 0) + weight));
  m.languages.forEach((l) => (next.languages[l] = (next.languages[l] ?? 0) + weight));
  m.cast.forEach((c) => (next.actors[c.name] = (next.actors[c.name] ?? 0) + weight));
  next.directors[m.director] = (next.directors[m.director] ?? 0) + weight;
  next.categories[m.category] = (next.categories[m.category] ?? 0) + weight;
  m.tags.forEach((t) => (next.tags[t] = (next.tags[t] ?? 0) + weight));
  return next;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      liked: [],
      saved: [],
      completed: [],
      history: [],
      following: [],
      comments: [],
      watchlists: [
        { id: "default", name: "My Watchlist", isPrivate: false, movieIds: [] },
      ],
      moodHistory: [],
      searchHistory: [],
      dismissed: [],
      signals: emptySignals(),

      // Swipe right — add to the default watchlist and learn from it.
      swipeRight: (id) =>
        set((s) => ({
          watchlists: s.watchlists.map((w) =>
            w.id === "default" && !w.movieIds.includes(id)
              ? { ...w, movieIds: [...w.movieIds, id] }
              : w
          ),
          dismissed: s.dismissed.filter((d) => d.id !== id),
          signals: reinforce(s.signals, id, 3),
        })),

      // Swipe left — hide from the feed for 2–3 days, then let it resurface.
      swipeLeft: (id) =>
        set((s) => ({
          dismissed: [
            ...s.dismissed.filter((d) => d.id !== id),
            { id, until: Date.now() + 2 * DAY + Math.random() * DAY },
          ],
        })),

      clearDismissed: () => set({ dismissed: [] }),

      toggleLike: (id) =>
        set((s) => {
          const on = s.liked.includes(id);
          return {
            liked: on ? s.liked.filter((x) => x !== id) : [...s.liked, id],
            signals: on ? s.signals : reinforce(s.signals, id, 3),
          };
        }),

      toggleSave: (id) =>
        set((s) => {
          const on = s.saved.includes(id);
          return {
            saved: on ? s.saved.filter((x) => x !== id) : [...s.saved, id],
            signals: on ? s.signals : reinforce(s.signals, id, 2),
          };
        }),

      markCompleted: (id) =>
        set((s) => ({
          completed: s.completed.includes(id) ? s.completed : [...s.completed, id],
          signals: reinforce(s.signals, id, 4),
        })),

      recordView: (id) =>
        set((s) => ({
          history: [id, ...s.history.filter((x) => x !== id)].slice(0, 100),
          signals: reinforce(s.signals, id, 0.5),
        })),

      toggleFollow: (name) =>
        set((s) => ({
          following: s.following.includes(name)
            ? s.following.filter((x) => x !== name)
            : [...s.following, name],
        })),

      addComment: (movieId, text, parentId) =>
        set((s) => ({
          comments: [
            ...s.comments,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              movieId,
              author: "you",
              text,
              createdAt: Date.now(),
              likes: 0,
              parentId,
            },
          ],
        })),

      createWatchlist: (name, isPrivate) => {
        const id = `wl-${Date.now()}`;
        set((s) => ({
          watchlists: [...s.watchlists, { id, name, isPrivate, movieIds: [] }],
        }));
        return id;
      },

      addToWatchlist: (listId, movieId) =>
        set((s) => ({
          watchlists: s.watchlists.map((w) =>
            w.id === listId && !w.movieIds.includes(movieId)
              ? { ...w, movieIds: [...w.movieIds, movieId] }
              : w
          ),
        })),

      recordMood: (current, desired) =>
        set((s) => ({
          moodHistory: [{ current, desired, at: Date.now() }, ...s.moodHistory].slice(0, 40),
        })),

      recordSearch: (q) =>
        set((s) => ({
          searchHistory: [q, ...s.searchHistory.filter((x) => x !== q)].slice(0, 25),
        })),
    }),
    // skipHydration: the client's first render must match the server's (both
    // use defaults). AppShell calls rehydrate() after mount. This prevents the
    // localStorage-vs-server hydration mismatch across every store-driven view.
    { name: "scrollflix-v1", skipHydration: true }
  )
);
