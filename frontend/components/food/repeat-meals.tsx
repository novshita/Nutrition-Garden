"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import { describeTotal, itemToPayload, MEAL_LABELS, shiftDay, type FoodItemPayload } from "@/lib/food";
import { formatShortDate } from "@/lib/format";
import type { FoodLog, FoodLogDay } from "@/lib/types/api";

export type CopiedFood = { name: string; item: FoodItemPayload };

/** The meals from the day before, to add again. You change the amounts, and nothing saves until you do. */
export function RepeatMeals({
  day,
  onCopy,
}: {
  day: string;
  onCopy: (log: FoodLog, foods: CopiedFood[], skipped: number) => void;
}) {
  const before = shiftDay(day, -1);
  const logs = useApi<FoodLogDay>(`/food/log?day=${before}`);

  const copy = (log: FoodLog) => {
    const foods: CopiedFood[] = [];
    for (const item of log.items) {
      const payload = itemToPayload(item);
      if (payload) foods.push({ name: item.food_name, item: payload });
    }
    onCopy(log, foods, log.items.length - foods.length);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Same as before</CardTitle>
        <CardDescription>
          {logs.data && logs.data.logs.length > 0
            ? `What you ate on ${formatShortDate(before)}. Add a meal, then change the amounts.`
            : logs.error
              ? logs.error.message
              : logs.data
                ? `Nothing was logged on ${formatShortDate(before)}.`
                : "Looking at the day before…"}
        </CardDescription>
      </CardHeader>
      {logs.data && logs.data.logs.length > 0 && (
        <CardContent className="flex flex-col gap-3">
          {logs.data.logs.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                <span className="font-medium">{MEAL_LABELS[log.meal_type]}</span>
                <span className="text-muted-foreground">
                  {" · "}
                  {log.items.map((i) => i.food_name).join(", ")}
                  {" · "}
                  {describeTotal(log.totals.calories, log.totals.items_missing.calories ?? 0, "kcal")}
                </span>
              </span>
              <Button type="button" size="sm" variant="outline" onClick={() => copy(log)}>
                Add to my meal
              </Button>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}
