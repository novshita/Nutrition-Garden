"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatLongDate } from "@/lib/format";
import { shiftDay } from "@/lib/food";

/** Choose which day the food diary shows and saves to. Days in the future are not allowed. */
export function DayPicker({
  day,
  today,
  onChange,
}: {
  day: string;
  today: string;
  onChange: (day: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Choose a day">
      <Button type="button" variant="outline" size="sm" onClick={() => onChange(shiftDay(day, -1))}>
        ← Day before
      </Button>
      <Input
        type="date"
        aria-label="Day"
        className="w-auto"
        value={day}
        max={today}
        onChange={(e) => e.target.value && e.target.value <= today && onChange(e.target.value)}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={day >= today}
        onClick={() => onChange(shiftDay(day, 1))}
      >
        Day after →
      </Button>
      {day !== today && (
        <Button type="button" size="sm" onClick={() => onChange(today)}>
          Back to today
        </Button>
      )}
      <span className="text-sm text-muted-foreground">
        {day === today ? "Today" : formatLongDate(day)}
      </span>
    </div>
  );
}
