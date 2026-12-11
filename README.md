# ScrollFlix 🎬

**The social feed for discovering movies, TV, anime & more.** Swipe. Feel. Discover.

ScrollFlix is *not* a streaming service — it's a TikTok-style **discovery** platform. Every swipe is a full-screen movie card with a cinematic autoplaying preview, and every interaction teaches the recommendation engine what to serve next.

Built with **Next.js 15 · TypeScript · Tailwind CSS · Framer Motion · Zustand**. Runs with **zero API keys** on a rich built-in catalog + `localStorage`, with clean seams for TMDB, Supabase, and a real LLM.

**Look & feel:** real trailer stills as poster art (pulled straight from each trailer, no API key), autoplaying trailers in the feed, the Inter + Archivo type pairing, and a restrained cinematic palette — no emoji-as-decoration (the mood picker keeps its emoji, since that's the feature).

## Quick start

```bash
npm install
npm run dev
# → http://localhost:3000  (this workspace uses port 3400)
```

## Features

| Area | What's there |
| --- | --- |
| **Vertical feed** (`/`) | Full-screen snap-scroll cards. The active card **autoplays its real trailer** (muted, looping, chrome-less) over the real still frame; tap anywhere to toggle sound. Like / comment / save / share / follow rail, "Watch Now" + "More Info", live "why recommended" chips. |
| **Mood Discovery** (`/mood`) | The signature feature. Row 1 *"how you feel now"* + Row 2 *"how you want to feel after"* blend into a recommendation recipe (e.g. Sad → Motivated = emotional stories with uplifting endings). |
| **Watch Now** | Opens a sheet of the **real streaming services** for that title (Netflix, Apple TV+, Prime Video, Max, Hulu, Disney+, Crunchyroll, Paramount+) — each is a live link into that platform's search. Licensed titles offer in-app play. |
| **Movie page** (`/movie/[id]`) | Hero, trailer, story, cast, director, ratings, reviews, languages, clickable streaming links, similar titles, watchlist. |
| **Filters** (`/filters`) | Genre, type, country, language, duration, year, age rating, streaming availability, min-rating slider — all live. |
| **AI Search** (`/search`) | Plain-English queries: *"something like Interstellar"*, *"best horror under 2 hours"*, *"something inspiring"*. Shows how it interpreted you. |
| **Trending** (`/trending`) | Popular today / this week / most saved / most liked. |
| **Profile** (`/profile`) | Avatar, stats, learned taste profile, favorites, mood history, and Saved / Liked / History / Watchlist tabs. |

## How the recommendation engine works

Every like (weight 3), save (2), completion (4), and view (0.5) reinforces a **signal profile** across genres, languages, actors, directors, categories, and tags (`src/lib/store.ts`). The feed and mood pages score the catalog against those signals **plus** the current+desired mood blend (`src/lib/recommend.ts`). Scoring is transparent — the same math produces the "✨ why recommended" chips.

## Architecture

```
src/
  app/            # routes: feed, mood, filters, search, trending, profile, movie/[id]
  components/     # Feed, MovieCard, ActionRail, Poster, CommentsSheet, TrailerModal, ...
  lib/
    movies.ts     # the catalog  (swap for a TMDB fetch layer — shape matches)
    types.ts      # Movie model
    recommend.ts  # scoring + similarity
    mood.ts       # mood options + blend recipes
    search.ts     # NL query parser (stand-in for an LLM endpoint)
    store.ts      # Zustand + localStorage: likes, saves, history, signals, watchlists
    supabase.ts   # seam + suggested schema for real auth/persistence
```

## Going to production

- **Real catalog / trailers** → replace `src/lib/movies.ts` with TMDB fetches (`TMDB_API_KEY`).
- **Auth + persistence** → follow `src/lib/supabase.ts`; the store's signal shape maps 1:1 to the suggested tables.
- **Real AI search & mood reasoning** → swap `src/lib/search.ts` for a Claude API call; keep the returned shape.

See `.env.example` for configuration.
