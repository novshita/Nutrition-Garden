"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { BloomingGarden, SleepingGarden } from "@/components/landing/hero-art";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** The spotlight: fully opaque in the middle, feathering out to nothing at the edge. */
function spotlight(x: number, y: number, radius: number): string {
  const r = radius;
  return `radial-gradient(circle ${r}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(255,255,255,1) 0px, rgba(255,255,255,1) ${r * 0.4}px, rgba(255,255,255,0.75) ${r * 0.6}px, rgba(255,255,255,0.4) ${r * 0.75}px, rgba(255,255,255,0.12) ${r * 0.88}px, rgba(255,255,255,0) ${r}px)`;
}

/**
 * The landing hero. A sleeping garden at night; move the pointer and a spotlight wakes it into bloom.
 * Scrolling does the same on its own: the spotlight widens as you scroll through the hero until the
 * whole garden is awake, while the headline lifts away and a second line appears.
 */
export function Hero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const wakeRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const bloom = bloomRef.current;
    if (!stage || !bloom) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const target = { x: stage.offsetWidth / 2, y: stage.offsetHeight * 0.62 };
    const smooth = { ...target };
    let progress = 0;
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
    };
    const onScroll = () => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const scrollable = wrap.offsetHeight - window.innerHeight;
      progress = clamp01(scrollable <= 0 ? 0 : -wrap.getBoundingClientRect().top / scrollable);
    };

    const tick = () => {
      smooth.x += (target.x - smooth.x) * (reduced ? 1 : 0.1);
      smooth.y += (target.y - smooth.y) * (reduced ? 1 : 0.1);
      const base = window.innerWidth < 640 ? 170 : 260;
      const reach = Math.hypot(stage.offsetWidth, stage.offsetHeight);
      const radius = base + progress * reach * 0.95;
      const mask = spotlight(smooth.x, smooth.y, radius);
      bloom.style.maskImage = mask;
      bloom.style.webkitMaskImage = mask;

      if (headRef.current) {
        const out = clamp01(progress * 1.7);
        headRef.current.style.opacity = String(1 - out);
        headRef.current.style.transform = `translateY(${-out * 60}px) scale(${1 - out * 0.06})`;
      }
      if (copyRef.current) copyRef.current.style.opacity = String(1 - clamp01(progress * 3));
      if (cueRef.current) cueRef.current.style.opacity = String(1 - clamp01(progress * 6));
      if (wakeRef.current) {
        const inn = clamp01((progress - 0.45) * 3);
        wakeRef.current.style.opacity = String(inn);
        wakeRef.current.style.transform = `translateY(${(1 - inn) * 30}px)`;
        wakeRef.current.style.pointerEvents = inn > 0.6 ? "auto" : "none";
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={wrapRef} id="top" className="relative h-[230vh] bg-black">
      <div ref={stageRef} className="sticky top-0 h-screen min-h-[640px] w-full overflow-hidden bg-black tracking-[-0.02em]">
        <div className="hero-zoom absolute inset-0 z-10 origin-center">
          <SleepingGarden />
        </div>

        <div
          ref={bloomRef}
          className="pointer-events-none absolute inset-0 z-30 [mask-repeat:no-repeat] [mask-size:100%_100%] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:100%_100%]"
        >
          <div className="hero-zoom absolute inset-0 origin-center">
            <BloomingGarden />
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-0 z-40"
          style={{
            background:
              "linear-gradient(180deg, rgba(5,10,9,0.55) 0%, rgba(5,10,9,0) 28%, rgba(5,10,9,0) 62%, rgba(5,10,9,0.7) 100%)",
          }}
        />

        <div ref={headRef} className="pointer-events-none absolute inset-x-0 top-[14%] z-50 flex flex-col items-center px-5 text-center">
          <h1 className="m-0 leading-[0.95] text-white [text-shadow:0_2px_28px_rgba(0,0,0,0.35)]">
            <span className="hero-anim hero-reveal block font-serif text-5xl font-normal tracking-[-0.05em] italic [animation-delay:0.25s] sm:text-7xl md:text-[96px]">
              Nourish yourself,
            </span>
            <span className="hero-anim hero-reveal -mt-1 block text-5xl font-normal tracking-[-0.08em] [animation-delay:0.42s] sm:text-7xl md:text-[96px]">
              watch it bloom
            </span>
          </h1>
        </div>

        <div
          ref={wakeRef}
          className="absolute inset-x-0 top-[24%] z-50 flex flex-col items-center gap-5 px-6 text-center opacity-0"
        >
          <p className="font-serif text-4xl leading-tight text-white italic [text-shadow:0_2px_24px_rgba(0,0,0,0.4)] sm:text-6xl">
            The garden is awake.
          </p>
          <p className="max-w-md text-base text-white/85 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]">
            Every little act grows a flower, and no missed day ever takes one away.
          </p>
          <Link
            href="/register"
            className="rounded-full bg-[var(--rose-d)] px-8 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:scale-[1.03] hover:brightness-90 hover:shadow-[0_10px_24px_-6px_rgba(184,63,96,0.55)] active:scale-95"
          >
            Plant your first seed
          </Link>
        </div>

        <div ref={copyRef}>
          <p className="hero-anim hero-fade absolute bottom-14 left-14 z-50 hidden max-w-[260px] text-sm leading-relaxed text-white/80 [animation-delay:0.7s] [text-shadow:0_1px_12px_rgba(0,0,0,0.45)] sm:block">
            A little food diary that wants to see you thrive. Log meals, water, sleep and mood, and a quiet garden grows beside you.
          </p>
          <div className="hero-anim hero-fade absolute right-5 bottom-10 left-5 z-50 flex max-w-full flex-col items-start gap-4 [animation-delay:0.85s] sm:right-10 sm:bottom-24 sm:left-auto sm:max-w-[260px] sm:gap-5 md:right-14">
            <p className="m-0 text-xs leading-relaxed text-white/80 [text-shadow:0_1px_12px_rgba(0,0,0,0.45)] sm:text-sm">
              Gentle, AI-guided calorie tracking for healthy weight gain, with a bunny who evolves and a fairy who never keeps score. Missing a day never takes a flower away.
            </p>
            <Link
              href="/register"
              className="inline-block rounded-full bg-[var(--rose-d)] px-7 py-3 text-sm font-medium text-white transition-all duration-200 hover:scale-[1.03] hover:brightness-90 hover:shadow-[0_10px_24px_-6px_rgba(184,63,96,0.55)] active:scale-95"
            >
              Plant your first seed
            </Link>
          </div>
        </div>

        <div ref={cueRef} aria-hidden="true" className="absolute bottom-5 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-1 text-[11px] tracking-[0.2em] text-white/70 uppercase">
          <span>Scroll</span>
          <span className="float block h-6 w-px bg-white/60" />
        </div>
      </div>
    </div>
  );
}
