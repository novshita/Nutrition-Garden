"use client";

import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { MonthGrid } from "@/components/calendar/month-grid";
import { WorkoutCard } from "@/components/dashboard/workout-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DaySummary } from "@/components/track/day-summary";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import { monthOf, monthRange, monthTitle, shiftMonth, type YearMonth } from "@/lib/calendar";
import type { CalendarDay, DayOverview } from "@/lib/types/api";
import { todayIn } from "@/lib/weight";

const KEY: { emoji: string; label: string }[] = [
  { emoji: "🍽️", label: "Food" },
  { emoji: "💧", label: "Water" },
  { emoji: "💪", label: "Workout" },
  { emoji: "😴", label: "Sleep" },
  { emoji: "🙂", label: "Mood" },
  { emoji: "👣", label: "Steps" },
  { emoji: "⚖️", label: "Weight" },
  { emoji: "📅", label: "Planned workout" },
];

function MonthView({
  month,
  today,
  unit,
}: {
  month: YearMonth;
  today: string;
  unit: "METRIC" | "IMPERIAL";
}) {
  const { start, end } = monthRange(month);
  const days = useApi<CalendarDay[]>(`/calendar?start_date=${start}&end_date=${end}`);
  const [selected, setSelected] = useState<string | null>(null);
  const detail = useApi<DayOverview>(selected ? `/calendar/${selected}` : null);

  return (
    <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div>
        {days.error ? (
          <p className="text-destructive">{days.error.message}</p>
        ) : days.data ? (
          <MonthGrid month={month} days={days.data} today={today} selected={selected} onSelect={setSelected} />
        ) : (
          <p className="text-muted-foreground">Turning the pages…</p>
        )}
      </div>

      {selected && detail.data?.date === selected ? (
        <div key={selected} className="flex flex-col gap-4">
          <DaySummary day={detail.data} unit={unit} />
          <WorkoutCard workout={detail.data.workout} />
          <p className="text-sm text-muted-foreground">
            To add or change something for this day, open the Check-in page and pick this date.
          </p>
        </div>
      ) : selected && detail.error ? (
        <p className="text-destructive">{detail.error.message}</p>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{selected ? "Opening the day…" : "Pick a day"}</CardTitle>
            <CardDescription>Tap any day to look back at what you looked after.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="eyebrow mb-3">What the little marks mean</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {KEY.map((mark) => (
                <li key={mark.label} className="flex items-center gap-2">
                  <span aria-hidden="true">{mark.emoji}</span>
                  <span className="text-muted-foreground">{mark.label}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function CalendarPage() {
  const { user, loading, error, signOut } = useSession();
  const profile = useProfile(user !== null);
  const [month, setMonth] = useState<YearMonth | null>(null);

  if (loading || (!user && error?.status === 401) || (user && !profile.data && !profile.error)) {
    return <p className="m-auto text-muted-foreground">One moment…</p>;
  }
  if (!user) {
    return <p className="m-auto text-destructive">{error?.message ?? "Something went wrong."}</p>;
  }
  if (profile.error && profile.error.status !== 404) {
    return <p className="m-auto text-destructive">{profile.error.message}</p>;
  }
  if (!profile.data) {
    return <p className="m-auto text-muted-foreground">One moment…</p>;
  }

  const { timezone, preferred_unit_system: unit } = profile.data.profile;
  const today = todayIn(timezone);
  const shown = month ?? monthOf(today);

  return (
    <div className="page-rise mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-[clamp(16px,4vw,48px)]">
      <AppHeader onSignOut={signOut} />
      <div className="flex flex-col gap-3.5">
        <span className="eyebrow">For looking back and planning ahead</span>
        <h1 className="display text-[clamp(40px,5vw,68px)]"><em>Calendar</em></h1>
        <p className="lead">Every dot is something you looked after. Empty days are just quiet days, and nothing is ever marked as missed.</p>
      </div>

      <div className="flex flex-col gap-7">
      <div className="flex items-center justify-between lg:justify-start lg:gap-6">
        <Button type="button" variant="outline" size="sm" onClick={() => setMonth(shiftMonth(shown, -1))}>
          ← Earlier
        </Button>
        <h2 className="text-lg font-medium" aria-live="polite">
          {monthTitle(shown)}
        </h2>
        <Button type="button" variant="outline" size="sm" onClick={() => setMonth(shiftMonth(shown, 1))}>
          Later →
        </Button>
      </div>

      {/* key: each month loads fresh and starts with no day selected. */}
      <MonthView key={`${shown.year}-${shown.month}`} month={shown} today={today} unit={unit} />
      </div>
    </div>
  );
}
