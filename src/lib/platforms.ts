// Official streaming services. URLs deep-link into each platform's search for
// the title, so "Watch Now" lands the user on the real service.
export interface Platform {
  name: string;
  bg: string;
  fg: string;
  short: string;
  url: (title: string) => string;
}

const q = (t: string) => encodeURIComponent(t);

export const PLATFORMS: Record<string, Platform> = {
  Netflix: {
    name: "Netflix",
    bg: "#E50914",
    fg: "#ffffff",
    short: "N",
    url: (t) => `https://www.netflix.com/search?q=${q(t)}`,
  },
  "Prime Video": {
    name: "Prime Video",
    bg: "#00A8E1",
    fg: "#00050d",
    short: "P",
    url: (t) => `https://www.amazon.com/s?k=${q(t)}&i=instant-video`,
  },
  Max: {
    name: "Max",
    bg: "#0046FF",
    fg: "#ffffff",
    short: "M",
    url: (t) => `https://play.max.com/search?q=${q(t)}`,
  },
  Hulu: {
    name: "Hulu",
    bg: "#1CE783",
    fg: "#0a2a1a",
    short: "h",
    url: (t) => `https://www.hulu.com/search?q=${q(t)}`,
  },
  "Disney+": {
    name: "Disney+",
    bg: "#0C3FC4",
    fg: "#ffffff",
    short: "D+",
    url: (t) => `https://www.disneyplus.com/search?q=${q(t)}`,
  },
  Crunchyroll: {
    name: "Crunchyroll",
    bg: "#F47521",
    fg: "#1a0a00",
    short: "CR",
    url: (t) => `https://www.crunchyroll.com/search?q=${q(t)}`,
  },
  "Paramount+": {
    name: "Paramount+",
    bg: "#0064FF",
    fg: "#ffffff",
    short: "P+",
    url: (t) => `https://www.paramountplus.com/search/?query=${q(t)}`,
  },
  "Apple TV+": {
    name: "Apple TV+",
    bg: "#111114",
    fg: "#ffffff",
    short: "tv",
    url: (t) => `https://tv.apple.com/search?term=${q(t)}`,
  },
};

export const getPlatform = (name: string): Platform =>
  PLATFORMS[name] ?? {
    name,
    bg: "#2a2a30",
    fg: "#ffffff",
    short: name.slice(0, 2),
    url: (t) => `https://www.google.com/search?q=watch+${q(t)}`,
  };
