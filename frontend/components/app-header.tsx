"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/lib/nav";

export function Sprout({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22V11" stroke="#2f4a2b" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M12 12C12 7 8 4 3 4c0 5 3 8 9 8z" fill="#4f6f45" />
      <path d="M12 14c0-4 3-7 9-7 0 5-3 8-9 8z" fill="#a9bf94" />
    </svg>
  );
}

const tab =
  "whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200";

export function AppHeader({ onSignOut }: { onSignOut: () => void }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const primary = NAV_ITEMS.filter((item) => item.primary);
  const more = NAV_ITEMS.filter((item) => !item.primary);
  const moreActive = more.some((item) => item.href === pathname);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") setOpen(false);
      } else if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header className="relative z-40 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
      <Link
        href="/welcome"
        className="flex items-center gap-2.5 font-serif text-[26px] leading-none font-medium text-primary italic tracking-[-0.02em]"
      >
        <Sprout />
        Nutrition Garden
      </Link>

      <nav
        aria-label="Main"
        className="order-3 flex w-full max-w-full items-center justify-center gap-1 rounded-3xl border border-border bg-[rgba(255,253,246,0.7)] p-1.5 backdrop-blur-md sm:rounded-full xl:order-none xl:w-auto"
      >
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-1 sm:flex-nowrap sm:overflow-x-auto">
          {primary.map((item) => {
            const active = item.href === pathname;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${tab} ${active ? "bg-primary text-white" : "text-[var(--muted-ink)] hover:bg-[rgba(79,111,69,0.12)] hover:text-primary"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="true"
            onClick={() => setOpen((value) => !value)}
            className={`${tab} cursor-pointer ${moreActive || open ? "bg-[rgba(79,111,69,0.16)] text-primary" : "text-[var(--muted-ink)] hover:bg-[rgba(79,111,69,0.12)] hover:text-primary"}`}
          >
            More <span aria-hidden="true">{open ? "▴" : "▾"}</span>
          </button>
          {open && (
            <div className="absolute right-0 z-50 mt-2 flex w-56 origin-top-right animate-in flex-col gap-0.5 rounded-3xl border border-border bg-[var(--paper)] p-2 shadow-[0_22px_44px_-20px_rgba(47,74,43,0.55)] duration-200 fade-in-0 zoom-in-95">
              {more.map((item) => {
                const active = item.href === pathname;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${active ? "bg-primary text-white" : "text-[var(--muted-ink)] hover:bg-[rgba(79,111,69,0.12)] hover:text-primary"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      <Button variant="outline" onClick={onSignOut}>
        Sign out
      </Button>
    </header>
  );
}
