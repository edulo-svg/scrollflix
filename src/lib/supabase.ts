// Seam for real auth + persistence. The app runs entirely on the mock catalog
// and localStorage (see store.ts); wire this up to move to Supabase.
//
// 1. npm i @supabase/supabase-js
// 2. Fill NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
// 3. Uncomment below and replace store persistence with Supabase queries.
//
// import { createClient } from "@supabase/supabase-js";
//
// export const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// );

export const isSupabaseConfigured =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Suggested schema (Postgres / Supabase):
 *
 *   profiles(id uuid pk, username text, bio text, avatar text)
 *   interactions(id, user_id, movie_id, type, created_at)   -- like|save|complete|view
 *   comments(id, user_id, movie_id, parent_id, text, created_at)
 *   watchlists(id, user_id, name, is_private)
 *   watchlist_items(watchlist_id, movie_id)
 *   follows(follower_id, followee)
 *   mood_history(id, user_id, current_mood, desired_mood, created_at)
 *
 * The recommendation engine in lib/recommend.ts reads the same signal shape,
 * so swapping the source is a drop-in change.
 */
