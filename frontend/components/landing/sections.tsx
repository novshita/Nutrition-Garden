"use client";

import { useState } from "react";
import Link from "next/link";
import { GardenScene } from "@/components/garden/garden-scene";
import { Reveal } from "@/components/landing/reveal";

const STEPS = [
  { n: "1", title: "Tell us about you", text: "Your height, weight and a goal weight give a gentle starting calorie estimate for healthy weight gain. You can change it any time, and it never changes silently." },
  { n: "2", title: "Log it the way you say it", text: "Write “two eggs and toast” and the fairy suggests what you meant. You review it, and nothing is saved until you say so." },
  { n: "3", title: "Watch the garden grow", text: "Meals, water, sleep, mood, steps and movement each earn a quiet point. Flowers bloom, your bunny grows, and a missed day takes nothing away." },
];

const FEATURES = [
  { icon: "🍳", title: "Food diary", text: "Search a real food database or just describe your meal. Calories, protein, carbs, fat and fibre are worked out for you." },
  { icon: "🧚", title: "A gentle fairy", text: "Warm, brief and never bossy. Meal ideas for the room you have left, and a weekly note that never keeps score." },
  { icon: "🐰", title: "A bunny who evolves", text: "Five stages from Seedling to Meadow keeper, with new flowers, paths and lanterns to place in your garden." },
  { icon: "💪", title: "Home workouts", text: "Bodyweight routines with a schedule that is yours to change. Record every set, or just the session." },
  { icon: "📅", title: "A calendar of kind acts", text: "Every dot is something you looked after. Empty days are just quiet days, and nothing is ever marked as missed." },
  { icon: "📈", title: "Trends, not verdicts", text: "Weight and BMI over the long view. If your weight stalls, you are offered a review, never a change." },
];

const STAGES = [
  { name: "Seedling", at: 0, text: "A quiet little garden. Your bunny has just arrived." },
  { name: "Sprout", at: 50, text: "A flower crown for your bunny, and the first paths and lanterns to place." },
  { name: "Bloom", at: 150, text: "A cosy scarf, and trees and ponds join the garden shed." },
  { name: "Blossom", at: 300, text: "Butterflies drift in, with cherry blossom and fairy lights to place." },
  { name: "Meadow keeper", at: 500, text: "A rainbow, a crystal fountain and a moon garden. The highest stage." },
];

const PROMISES = [
  { title: "No punishment, ever", text: "Missing a day never takes a flower away. Points only go up." },
  { title: "The fairy proposes, you decide", text: "AI never saves a meal or changes a goal on its own. You confirm everything." },
  { title: "Estimates, honestly labelled", text: "Calories and BMI are rough guides, never a diagnosis and never a verdict on you." },
  { title: "Your data is yours", text: "Delete your account in Settings and every meal, weight and memory goes with it." },
];

function stageFor(points: number): number {
  let stage = 1;
  STAGES.forEach((s, i) => {
    if (points >= s.at) stage = i + 1;
  });
  return stage;
}

export function LandingSections() {
  const [points, setPoints] = useState(60);
  const stage = stageFor(points);
  const current = STAGES[stage - 1];
  const next = STAGES[stage];

  return (
    <div className="relative z-10 -mt-12 rounded-t-[44px] bg-[var(--cream)] shadow-[0_-30px_60px_-30px_rgba(0,0,0,0.5)]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-28 px-[clamp(16px,4vw,48px)] py-24 sm:py-32">
        <section id="how" className="flex scroll-mt-24 flex-col gap-12">
          <Reveal className="flex flex-col gap-3.5">
            <span className="eyebrow">How it works</span>
            <h2 className="display text-[clamp(36px,5vw,64px)]">
              Three small steps, <em>no pressure</em>
            </h2>
            <p className="lead">Made for people who want to gain weight healthily, and who deserve a kinder tool than a spreadsheet of red numbers.</p>
          </Reveal>
          <ol className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.n}>
                <Reveal delay={i * 0.12} className="h-full">
                  <div className="relative h-full rounded-[28px] border border-border bg-[rgba(255,253,246,0.8)] p-7 shadow-[0_22px_44px_-30px_rgba(47,74,43,0.5)] transition-transform duration-300 hover:-translate-y-1.5">
                    <span className="font-serif text-6xl leading-none text-[var(--rose)] italic">{step.n}</span>
                    <h3 className="mt-4 font-serif text-[28px] leading-[1.1] font-medium tracking-[-0.02em] text-primary">{step.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="flex scroll-mt-24 flex-col gap-12">
          <Reveal className="flex flex-col gap-3.5">
            <span className="eyebrow">Everything in one quiet place</span>
            <h2 className="display text-[clamp(36px,5vw,64px)]">
              A diary that <em>looks after you</em>
            </h2>
          </Reveal>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => (
              <li key={feature.title}>
                <Reveal delay={(i % 3) * 0.1} className="h-full">
                  <article className="group h-full rounded-[28px] border border-border bg-[rgba(255,253,246,0.8)] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-[0_28px_50px_-28px_rgba(47,74,43,0.6)]">
                    <span className="grid size-14 place-items-center rounded-full bg-[var(--blush)] text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                      {feature.icon}
                    </span>
                    <h3 className="mt-5 font-serif text-[26px] leading-[1.1] font-medium tracking-[-0.02em] text-primary">{feature.title}</h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{feature.text}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section id="garden" className="grid scroll-mt-24 items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-[28px] border border-border bg-[rgba(255,253,246,0.8)] p-6 shadow-[0_22px_44px_-30px_rgba(47,74,43,0.5)]">
              <GardenScene points={points} stage={stage} />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-6">
            <span className="eyebrow">Try it</span>
            <h2 className="display text-[clamp(36px,5vw,64px)]">
              Grow a garden, <em>one point at a time</em>
            </h2>
            <p className="lead">Drag the slider to see how the garden and bunny change as points are earned. Click the bunny to say hello.</p>
            <div className="flex flex-col gap-3 rounded-[22px] bg-[var(--blush)] p-5">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="try-points" className="text-[13px] font-semibold text-primary">
                  Growth points
                </label>
                <span className="font-serif text-2xl text-[var(--rose-d)]">{points}</span>
              </div>
              <input
                id="try-points"
                type="range"
                min={0}
                max={520}
                step={5}
                value={points}
                onChange={(event) => setPoints(Number(event.target.value))}
                className="h-7 w-full accent-[var(--leaf)]"
              />
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-primary">
                  Stage {stage}, {current.name}.
                </span>{" "}
                {current.text}
                {next ? ` ${next.at - points} more points until ${next.name}.` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Jump to a stage">
              {STAGES.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  aria-pressed={stage === i + 1}
                  onClick={() => setPoints(s.at === 0 ? 0 : s.at)}
                  className={`min-h-11 cursor-pointer rounded-full border px-[18px] text-sm font-medium transition-colors ${
                    stage === i + 1
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-[rgba(255,253,246,0.7)] text-primary hover:border-[var(--leaf)]"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </Reveal>
        </section>

        <section
          id="promises"
          className="relative -mx-[clamp(16px,4vw,48px)] scroll-mt-24 overflow-hidden rounded-[36px] bg-[var(--leaf-d)] px-[clamp(24px,5vw,72px)] py-16 text-white sm:mx-0"
        >
          <Reveal className="flex max-w-3xl flex-col gap-3.5">
            <span className="text-xs font-semibold tracking-[0.14em] text-[var(--blush)] uppercase">Our gentle promises</span>
            <h2 className="font-serif text-[clamp(36px,5vw,64px)] leading-none font-medium tracking-[-0.035em]">
              No streaks. No scores. <em className="font-normal text-[var(--blush)]">No guilt.</em>
            </h2>
          </Reveal>
          <ul className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {PROMISES.map((promise, i) => (
              <li key={promise.title}>
                <Reveal delay={i * 0.1}>
                  <div className="flex gap-4">
                    <span aria-hidden="true" className="mt-1 size-3 flex-none rounded-full bg-[var(--blush)]" />
                    <div>
                      <h3 className="font-serif text-2xl font-medium">{promise.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-white/80">{promise.text}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col items-center gap-6 pb-6 text-center">
          <Reveal className="flex flex-col items-center gap-6">
            <span className="eyebrow">Ready when you are</span>
            <h2 className="display text-[clamp(40px,6vw,84px)]">
              Plant your first <em>seed</em>
            </h2>
            <p className="lead">It takes a minute. Your garden will be waiting, however long you take.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center rounded-full bg-[var(--rose-d)] px-8 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-px hover:shadow-[0_10px_22px_-8px_rgba(168,67,95,0.6)] active:scale-95"
              >
                Create my garden
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-12 items-center rounded-full border border-primary px-8 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-white"
              >
                I already have one
              </Link>
            </div>
          </Reveal>
        </section>
      </div>

      <div className="meadow !mt-0" aria-hidden="true" />
      <footer className="bg-[#34502f] px-6 pb-8 text-center text-xs text-white/70">
        Nutrition Garden. Estimates only, not medical advice.
      </footer>
    </div>
  );
}
