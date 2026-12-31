"use client";

import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { AiFoodEntry } from "@/components/food/ai-food-entry";
import { DayPicker } from "@/components/food/day-picker";
import { CustomFoodFormView } from "@/components/food/custom-food-form";
import { FoodLogList } from "@/components/food/food-log-list";
import { FoodSearch } from "@/components/food/food-search";
import { MealDraft, type DraftItem } from "@/components/food/meal-draft";
import { RepeatMeals, type CopiedFood } from "@/components/food/repeat-meals";
import { NutritionTotals } from "@/components/food/nutrition-totals";
import { PortionPicker } from "@/components/food/portion-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import { defaultMealType, scaleItem, todayIso, type FoodItemPayload } from "@/lib/food";
import type { DailyNutrition, FoodItem, FoodLog, FoodLogDay, MealType } from "@/lib/types/api";

type Mode = "search" | "custom" | "ai";

export default function FoodPage() {
  const { user, loading, error, signOut } = useSession();
  const profile = useProfile(user !== null);
  const ready = profile.data !== null;
  const [picked, setPicked] = useState<string | null>(null); // null means today
  const query = picked ? `?day=${picked}` : "";
  const logs = useApi<FoodLogDay>(ready ? `/food/log${query}` : null);
  const daily = useApi<DailyNutrition>(ready ? `/nutrition/daily${query}` : null);

  const [mode, setMode] = useState<Mode>("search");
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [draft, setDraft] = useState<DraftItem[]>([]);
  const [meal, setMeal] = useState<MealType | null>(null); // null means the usual one for this time of day
  const [notice, setNotice] = useState<string | null>(null);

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

  // Read here, after the loading screens, so the date is never frozen into the built page.
  const today = todayIso();
  const day = picked ?? today;
  const isToday = day === today;

  const addToDraft = (name: string, item: FoodItemPayload) => {
    setDraft((current) => [...current, { key: crypto.randomUUID(), name, item, base: item }]);
    setSelected(null);
  };
  const copyMeal = (log: FoodLog, foods: CopiedFood[], skipped: number) => {
    setDraft((current) => [
      ...current,
      ...foods.map((f) => ({ key: crypto.randomUUID(), name: f.name, item: f.item, base: f.item })),
    ]);
    setMeal(log.meal_type);
    setNotice(skipped > 0 ? `${skipped} ${skipped === 1 ? "food was" : "foods were"} left out because its calories were not saved.` : null);
  };
  const changeQuantity = (key: string, quantity: number) =>
    setDraft((current) => current.map((d) => (d.key === key ? { ...d, item: scaleItem(d.base, quantity) } : d)));
  const refresh = () => {
    logs.reload();
    daily.reload();
  };

  return (
    <div className="page-rise mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-[clamp(16px,4vw,48px)]">
      <AppHeader onSignOut={signOut} />
      <div className="flex flex-col gap-3.5">
        <span className="eyebrow">Food diary</span>
        <h1 className="display text-[clamp(40px,5vw,68px)]"><em>Food</em></h1>
        <p className="lead">Write it the way you would say it. The fairy suggests, you decide, and nothing is saved until you say so.</p>
        <DayPicker day={day} today={today} onChange={setPicked} />
      </div>

      <div className="flex flex-col gap-7 lg:block lg:columns-2 lg:gap-7 lg:[&>*]:mb-7 lg:[&>*]:break-inside-avoid">
      {daily.data && <NutritionTotals daily={daily.data} isToday={isToday} />}

      <Card>
        <CardHeader>
          <CardTitle>Add food</CardTitle>
          <div className="flex gap-2 pt-2" role="group" aria-label="How to add food">
            <Button
              type="button"
              variant={mode === "search" ? "default" : "outline"}
              aria-pressed={mode === "search"}
              onClick={() => setMode("search")}
            >
              Search foods
            </Button>
            <Button
              type="button"
              variant={mode === "custom" ? "default" : "outline"}
              aria-pressed={mode === "custom"}
              onClick={() => setMode("custom")}
            >
              Add my own
            </Button>
            <Button
              type="button"
              variant={mode === "ai" ? "default" : "outline"}
              aria-pressed={mode === "ai"}
              onClick={() => setMode("ai")}
            >
              Tell the fairy 🧚
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {mode === "search" ? (
            <>
              <FoodSearch onSelect={setSelected} />
              {selected && (
                <PortionPicker
                  key={selected.fdc_id}
                  food={selected}
                  onAdd={addToDraft}
                  onCancel={() => setSelected(null)}
                />
              )}
            </>
          ) : mode === "ai" ? (
            <AiFoodEntry day={day} onSaved={refresh} />
          ) : (
            <CustomFoodFormView onAdd={addToDraft} />
          )}
        </CardContent>
      </Card>

      <RepeatMeals day={day} onCopy={copyMeal} />

      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}

      <MealDraft
        items={draft}
        day={day}
        mealType={meal ?? defaultMealType(new Date().getHours())}
        onMealType={setMeal}
        onQuantity={changeQuantity}
        onRemove={(key) => setDraft((current) => current.filter((i) => i.key !== key))}
        onSaved={() => {
          setDraft([]);
          setNotice(null);
          refresh();
        }}
      />

      {logs.data ? (
        <FoodLogList logs={logs.data.logs} day={day} isToday={isToday} onChanged={refresh} />
      ) : (
        <p className="text-muted-foreground">
          {logs.error ? logs.error.message : isToday ? "Gathering today's meals…" : "Gathering that day's meals…"}
        </p>
      )}
      </div>
    </div>
  );
}
