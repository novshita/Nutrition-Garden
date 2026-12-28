"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { api, ApiError } from "@/lib/api/client";
import {
  formatDuration,
  formatInt,
  formatSeconds,
  formatVolume,
  formatWeight,
  percentOf,
  waterQuickAmounts,
} from "@/lib/format";
import type { DayOverview, Garden, GrowthAction, Mood, UnitSystem } from "@/lib/types/api";

const MOOD_LABELS: Record<Mood, string> = {
  GREAT: "😄 Great",
  GOOD: "🙂 Good",
  OKAY: "😐 Okay",
  LOW: "😔 Low",
  ROUGH: "😣 Rough",
};

const tileBase =
  "relative flex flex-col gap-1.5 rounded-[22px] border p-5 transition-all duration-200 shadow-[0_18px_36px_-28px_rgba(47,74,43,0.5)]";
const tileState = (done: boolean) =>
  done ? "border-[var(--leaf)] bg-[rgba(214,229,198,0.75)]" : "border-border bg-[rgba(255,253,246,0.8)]";

/** A tick when today's point is earned, an empty ring when not. */
function DoneMark({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute top-4 right-4 flex size-6 items-center justify-center rounded-full border-2 ${
        done ? "border-primary bg-primary text-white" : "border-[var(--leaf)]"
      }`}
    >
      {done && (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 6.2l2.4 2.4 4.6-5" />
        </svg>
      )}
    </span>
  );
}

function LinkTile({
  href,
  title,
  done,
  compact,
  children,
}: {
  href: string;
  title: string;
  done: boolean;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`${tileBase} ${tileState(done)} ${compact ? "min-h-[112px]" : "min-h-[150px]"} hover:-translate-y-0.5 hover:border-primary`}
    >
      <DoneMark done={done} />
      <span className="eyebrow pr-8">
        {title}
        <span className="sr-only">{done ? " (done today)" : " (not done yet today)"}</span>
      </span>
      {children}
    </Link>
  );
}

const Value = ({ children }: { children: ReactNode }) => (
  <span className="font-serif text-2xl leading-tight font-medium tracking-[-0.02em] text-[var(--rose-d)]">{children}</span>
);
const Hint = ({ children }: { children: ReactNode }) => (
  <span className="text-sm text-muted-foreground">{children}</span>
);

function WaterTile({
  day,
  done,
  unit,
  onAdded,
}: {
  day: DayOverview;
  done: boolean;
  unit: UnitSystem;
  onAdded: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add(amountMl: number) {
    setBusy(true);
    setError(null);
    try {
      await api("/water", { method: "POST", body: { amount_ml: amountMl } });
      onAdded();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${tileBase} ${tileState(done)} min-h-[150px]`}>
      <DoneMark done={done} />
      <h3 className="eyebrow pr-8">
        Water
        <span className="sr-only">{done ? " (done today)" : " (not done yet today)"}</span>
      </h3>
      <Value>
        {formatVolume(day.water_ml, unit)}
        <span className="font-sans text-sm font-normal text-muted-foreground"> of {formatVolume(day.water_target_ml, unit)}</span>
      </Value>
      <ProgressBar value={percentOf(day.water_ml, day.water_target_ml) ?? 0} label="Water toward today's goal" />
      <div className="mt-1 flex flex-wrap gap-2">
        {waterQuickAmounts(unit).map((amount) => (
          <Button key={amount.ml} type="button" size="sm" variant="outline" disabled={busy} onClick={() => add(amount.ml)}>
            + {amount.label}
          </Button>
        ))}
      </div>
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    </section>
  );
}

function moveSummary(workout: DayOverview["workout"]): { value: string; hint: string } {
  const { planned, completed } = workout;
  if (completed.length > 0) {
    const first = completed[0];
    const more = completed.length > 1 ? ` + ${completed.length - 1} more` : "";
    return { value: `${first.template_name ?? "Workout"} · ${formatSeconds(first.duration_seconds)}${more}`, hint: "Nicely done." };
  }
  if (planned?.is_rest_day) return { value: "Rest day 🌿", hint: "Rest is part of growing." };
  if (planned) return { value: planned.template_name ?? "Your workout", hint: "Planned for today. Ready whenever you are." };
  return { value: "Nothing planned", hint: "A workout or a stretch counts." };
}

/**
 * Today's little things in one place: each tile shows where you are and takes you to log it, and a tick
 * means it earned its garden point today. Meals, water and movement come first, then the daily check-ins.
 */
export function TodayCare({
  day,
  garden,
  unit,
  currentWeightKg,
  onChange,
}: {
  day: DayOverview;
  garden: Garden;
  unit: UnitSystem;
  currentWeightKg: number;
  onChange: () => void;
}) {
  const done = (action: GrowthAction) => garden.today_actions.includes(action);
  const move = moveSummary(day.workout);
  const eaten = day.calories.consumed;

  return (
    <section aria-labelledby="today-care" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="eyebrow">Today&apos;s care</span>
        <h2 id="today-care" className="display text-[clamp(28px,3.2vw,42px)]">
          One point for each <em>kind act</em>
        </h2>
        <p className="lead">Tap a tile to log it. A tick means it earned its point today. Missing a day never takes a flower away.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <LinkTile href="/food" title="Meals" done={done("FOOD_LOGGED")}>
          <Value>{eaten ? `${formatInt(eaten)} kcal` : "Nothing yet"}</Value>
          <Hint>{eaten ? "Add another meal or snack" : "Log a meal in your food diary"}</Hint>
        </LinkTile>
        <WaterTile day={day} done={done("WATER_LOGGED")} unit={unit} onAdded={onChange} />
        <LinkTile href="/workouts" title="Move a little" done={done("WORKOUT_COMPLETED")}>
          <Value>{move.value}</Value>
          <Hint>{move.hint}</Hint>
        </LinkTile>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <LinkTile href="/track" title="Sleep" done={done("SLEEP_LOGGED")} compact>
          {day.sleep_minutes === null ? <Value>—</Value> : <Value>{formatDuration(day.sleep_minutes)}</Value>}
          <Hint>{day.sleep_minutes === null ? "Log last night's sleep" : "Last night"}</Hint>
        </LinkTile>
        <LinkTile href="/track" title="Mood" done={done("MOOD_LOGGED")} compact>
          {day.mood === null ? <Value>—</Value> : <Value>{MOOD_LABELS[day.mood]}</Value>}
          <Hint>{day.mood === null ? "Check in with your mood" : "Today"}</Hint>
        </LinkTile>
        <LinkTile href="/track" title="Steps" done={done("STEPS_LOGGED")} compact>
          {day.steps === null ? <Value>—</Value> : <Value>{formatInt(day.steps)}</Value>}
          <Hint>{day.steps === null ? "How many today?" : "So far today"}</Hint>
        </LinkTile>
        <LinkTile href="/weight" title="Weight" done={done("WEIGHT_LOGGED")} compact>
          <Value>{formatWeight(day.weight_kg ?? currentWeightKg, unit)}</Value>
          <Hint>{day.weight_kg === null ? "Latest. Weigh in whenever you like" : "Weighed today"}</Hint>
        </LinkTile>
      </div>
    </section>
  );
}
