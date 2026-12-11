export type Category =
  | "Movie"
  | "TV Show"
  | "Anime"
  | "Cartoon"
  | "Animated Film"
  | "Documentary"
  | "Short Film";

export interface Person {
  name: string;
  role?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number; // out of 5
  text: string;
}

export interface Clip {
  id: string; // YouTube id
  title: string;
  kind: "Behind the Scenes" | "Featurette" | "Interview" | "VFX Breakdown";
}

export interface Movie {
  id: string;
  title: string;
  year: number;
  category: Category;
  genres: string[];
  runtime: number; // minutes
  rating: number; // /10 (IMDb/TMDB style)
  ageRating: string; // e.g. PG-13
  country: string;
  languages: string[];
  description: string;
  studio: string;
  director: string;
  cast: Person[];
  // Visual identity
  gradient: [string, string, string];
  accent: string;
  emoji: string;
  // Optional real media (progressive enhancement)
  youtubeId?: string;
  bts?: Clip[]; // behind-the-scenes / featurettes / interviews
  licensed: boolean;
  partners: string[];
  reviews: Review[];
  similar: string[]; // ids
  // Signals used by the mood + recommendation engine
  moodFit: string[]; // current moods this suits
  moodDelivers: string[]; // desired after-moods this delivers
  tags: string[];
  popularityDay: number;
  popularityWeek: number;
  saves: number;
  likes: number;
}
