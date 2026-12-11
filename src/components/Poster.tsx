"use client";

import { useState } from "react";
import type { Movie } from "@/lib/types";
import { posterStyle, ytThumb, cn } from "@/lib/utils";

export function Poster({
  movie,
  animate = false,
  className,
  rounded = false,
  eager = false,
}: {
  movie: Movie;
  animate?: boolean;
  className?: string;
  rounded?: boolean;
  eager?: boolean;
}) {
  const [src, setSrc] = useState(
    movie.youtubeId ? ytThumb(movie.youtubeId, "maxres") : ""
  );

  return (
    <div
      className={cn("relative overflow-hidden bg-black", rounded && "rounded-2xl", className)}
      style={posterStyle(movie.gradient)}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={movie.title}
          loading={eager ? "eager" : "lazy"}
          onError={() => {
            if (movie.youtubeId && src.includes("maxres")) {
              setSrc(ytThumb(movie.youtubeId, "hq"));
            }
          }}
          className={cn(
            "absolute inset-0 h-full w-full object-cover",
            animate && "animate-kenburns"
          )}
        />
      )}
      {/* subtle colour grade from the title's palette */}
      <div
        className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-40"
        style={posterStyle(movie.gradient)}
      />
      {/* fine film grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
