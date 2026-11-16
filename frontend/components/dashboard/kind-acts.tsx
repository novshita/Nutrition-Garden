import Link from "next/link";
import type { Garden, GrowthAction } from "@/lib/types/api";

const ACTS: { action: GrowthAction; label: string; sub: string; href: string }[] = [
  { action: "FOOD_LOGGED", label: "Log a meal", sub: "Food diary", href: "/food" },
  { action: "WATER_LOGGED", label: "Log some water", sub: "250 ml is a good start", href: "/track" },
  { action: "WORKOUT_COMPLETED", label: "Move a little", sub: "A workout or a stretch", href: "/workouts" },
  { action: "STEPS_LOGGED", label: "Enter your steps", sub: "How many today?", href: "/track" },
  { action: "SLEEP_LOGGED", label: "Log last night's sleep", sub: "Bedtime and wake time", href: "/track" },
  { action: "MOOD_LOGGED", label: "Check in with your mood", sub: "Great to Rough", href: "/track" },
  { action: "WEIGHT_LOGGED", label: "Log your weight", sub: "Whenever you like", href: "/weight" },
];

/** The little things that grow the garden. Each is a link to where you do it; done ones fill in. */
export function KindActs({ garden }: { garden: Garden }) {
  return (
    <section aria-labelledby="kind-acts" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2.5">
        <span className="eyebrow">Little things that help it grow</span>
        <h2 id="kind-acts" className="display text-[clamp(32px,4vw,52px)]">
          One point for each <em>kind act</em>
        </h2>
        <p className="lead">Each one earns a point, once a day. Missing a day never takes a flower away.</p>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-4">
        {ACTS.map((act) => {
          const done = garden.today_actions.includes(act.action);
          return (
            <li key={act.action}>
              <Link
                href={act.href}
                className={`flex min-h-[72px] items-center gap-3.5 rounded-[22px] border px-[18px] py-3.5 transition-all duration-200 hover:-translate-y-0.5 ${
                  done
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-[rgba(255,253,246,0.8)] hover:bg-[rgba(255,253,246,1)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-[26px] flex-none rounded-full border-2 transition-colors ${
                    done ? "border-[var(--blush)] bg-[var(--blush)]" : "border-[var(--leaf)]"
                  }`}
                />
                <span className="flex flex-col">
                  <span className="text-[13px] font-semibold">
                    {act.label}
                    {done && <span className="sr-only"> (done today)</span>}
                  </span>
                  <span className={`text-[13px] ${done ? "opacity-80" : "text-muted-foreground"}`}>{act.sub}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
