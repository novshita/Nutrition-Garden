"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/use-api";
import type { User } from "@/lib/types/api";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#garden", label: "The garden" },
  { href: "#promises", label: "Promises" },
];

/** Floats over the hero, then settles into a frosted bar once you scroll. */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const signedIn = useApi<User>("/auth/me").data !== null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ${
        scrolled ? "bg-[rgba(18,32,26,0.72)] py-2 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.6)] backdrop-blur-xl" : "py-4 sm:py-5"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-5 md:px-14">
        <Link href="#top" className="flex items-center gap-2 text-white">
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 22V11" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M12 12C12 7 8 4 3 4c0 5 3 8 9 8z" fill="#fff" />
            <path d="M12 14c0-4 3-7 9-7 0 5-3 8-9 8z" fill="#fff" opacity="0.85" />
          </svg>
          <span className="font-serif text-2xl leading-none italic">Nutrition Garden</span>
        </Link>

        <nav
          aria-label="Sections"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/30 bg-white/20 p-2 backdrop-blur-md md:flex"
        >
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/20 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {signedIn ? (
            <Link
              href="/"
              className="hidden rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100 sm:block"
            >
              My garden
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-full px-4 py-2.5 text-sm font-medium text-white/85 transition-colors hover:text-white sm:block"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="hidden rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100 md:block"
              >
                Sign up
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-11 cursor-pointer items-center justify-center md:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-4 mt-2 flex animate-in flex-col gap-1 rounded-3xl border border-white/20 bg-[rgba(18,32,26,0.92)] p-3 backdrop-blur-xl duration-200 fade-in-0 slide-in-from-top-2 md:hidden">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-full px-4 py-3 text-sm font-medium text-white/85 hover:bg-white/10"
            >
              {link.label}
            </a>
          ))}
          {signedIn ? (
            <Link href="/" className="rounded-full bg-white px-4 py-3 text-center text-sm font-semibold text-gray-900">
              My garden
            </Link>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-3 text-sm font-medium text-white/85 hover:bg-white/10">
                Sign in
              </Link>
              <Link href="/register" className="rounded-full bg-white px-4 py-3 text-center text-sm font-semibold text-gray-900">
                Sign up
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
