import type { Movie } from "./types";

// Verified IMDb title ids for the catalog. Titles without an id fall back to an
// IMDb title search (always correct, one extra click). In production these come
// straight from TMDB's `external_ids` endpoint.
const IMDB_IDS: Record<string, string> = {
  interstellar: "tt0816692",
  inception: "tt1375666",
  parasite: "tt6751668",
  "mad-max": "tt1392190",
  "la-la-land": "tt3783958",
  whiplash: "tt2582802",
  "spider-verse": "tt4633694",
  coco: "tt2380307",
  "spirited-away": "tt0245429",
  "your-name": "tt5311514",
  "attack-on-titan": "tt2560140",
  "breaking-bad": "tt0903747",
  "stranger-things": "tt4574334",
  "the-bear": "tt14452776",
  "avatar-tla": "tt0417299",
  "free-solo": "tt7775622",
  "my-octopus-teacher": "tt12888462",
  paperman: "tt2388725",
};

export function imdbUrl(movie: Movie): string {
  const id = IMDB_IDS[movie.id];
  if (id) return `https://www.imdb.com/title/${id}/`;
  return `https://www.imdb.com/find/?q=${encodeURIComponent(movie.title)}`;
}
