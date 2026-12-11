import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRuntime(min: number): string {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function compactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${n}`;
}

// Real still frames straight from YouTube — no API key, no external image host
// beyond the trailer's own thumbnail. `maxres` isn't guaranteed, so callers
// fall back to `hqdefault` (always present) on error.
export function ytThumb(
  youtubeId: string,
  quality: "maxres" | "hq" | "sd" = "maxres"
): string {
  const q =
    quality === "maxres" ? "maxresdefault" : quality === "sd" ? "sddefault" : "hqdefault";
  return `https://i.ytimg.com/vi/${youtubeId}/${q}.jpg`;
}

export function posterStyle(gradient: [string, string, string]) {
  return {
    backgroundImage: `radial-gradient(120% 120% at 20% 15%, ${gradient[2]}22 0%, transparent 45%), radial-gradient(140% 140% at 85% 90%, ${gradient[2]}18 0%, transparent 50%), linear-gradient(155deg, ${gradient[0]} 0%, ${gradient[1]} 55%, ${gradient[0]} 100%)`,
  };
}
