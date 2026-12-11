"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Sparkles, SlidersHorizontal, Search, TrendingUp, User } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Feed", icon: Home },
  { href: "/mood", label: "Mood", icon: Sparkles },
  { href: "/search", label: "Search", icon: Search },
  { href: "/trending", label: "Trending", icon: TrendingUp },
  { href: "/filters", label: "Filters", icon: SlidersHorizontal },
  { href: "/profile", label: "You", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Load persisted state only after the first client render (see store.ts).
  useEffect(() => {
    useStore.persist.rehydrate();
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="min-h-[100dvh]">
      {/* Desktop / tablet sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-[100dvh] w-[84px] flex-col items-center gap-2 border-r border-white/5 bg-black/40 py-6 backdrop-blur-xl md:flex xl:w-[220px] xl:items-start xl:px-5">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-accent text-lg font-black">
            S
          </span>
          <span className="hidden text-lg font-black tracking-tight xl:block">
            Scroll<span className="text-brand">Flix</span>
          </span>
        </Link>
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "group flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-sm font-semibold transition xl:px-4",
              isActive(href)
                ? "bg-white/10 text-white"
                : "text-white/55 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon
              className={cn(
                "h-6 w-6 shrink-0 transition",
                isActive(href) ? "text-brand" : ""
              )}
            />
            <span className="hidden xl:block">{label}</span>
          </Link>
        ))}
      </aside>

      {/* Main content */}
      <main className="md:pl-[84px] xl:pl-[220px]">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-white/10 bg-black/55 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-2xl md:hidden">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition",
              isActive(href) ? "text-white" : "text-white/50"
            )}
          >
            <Icon className={cn("h-6 w-6", isActive(href) ? "text-brand" : "")} />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
