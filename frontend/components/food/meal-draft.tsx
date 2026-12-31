"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { api, ApiError } from "@/lib/api/client";
import { consumedAtFor, MEAL_LABELS, MEAL_ORDER, type FoodItemPayload } from "@/lib/food";
import type { FoodLog, MealType } from "@/lib/types/api";

/** `base` is the food as first added; amounts are always scaled from it, so edits never drift. */
export type DraftItem = { key: string; name: string; item: FoodItemPayload; base: FoodItemPayload };

/** One food in the meal, with an amount you can change. */
function DraftRow({
  entry,
  onRemove,
  onQuantity,
}: {
  entry: DraftItem;
  onRemove: () => void;
  onQuantity: (quantity: number) => void;
}) {
  const [text, setText] = useState(String(entry.item.quantity));
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
      <span className="flex flex-wrap items-center gap-2">
        <Input
          aria-label={`Amount of ${entry.name}`}
          className="h-8 w-20"
          inputMode="decimal"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const n = Number(e.target.value);
            if (Number.isFinite(n) && n > 0 && n <= 100_000) onQuantity(n);
          }}
        />
        <span>
          {entry.item.unit} · {entry.name}
        </span>
      </span>
      <Button type="button" size="sm" variant="ghost" onClick={onRemove}>
        Remove
      </Button>
    </li>
  );
}

/** The meal being put together. Nothing is saved until "Save meal". */
export function MealDraft({
  items,
  day,
  mealType,
  onMealType,
  onRemove,
  onQuantity,
  onSaved,
}: {
  items: DraftItem[];
  day: string;
  mealType: MealType;
  onMealType: (meal: MealType) => void;
  onRemove: (key: string) => void;
  onQuantity: (key: string, quantity: number) => void;
  onSaved: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await api<FoodLog>("/food/log", {
        method: "POST",
        body: { meal_type: mealType, items: items.map((i) => i.item), consumed_at: consumedAtFor(day, mealType) },
      });
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your meal</CardTitle>
        <CardDescription>
          {items.length === 0
            ? "Foods you add will gather here. Nothing is saved until you save the meal."
            : `${items.length} ${items.length === 1 ? "food" : "foods"} ready to save.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {items.length > 0 && (
          <>
            <ul className="flex flex-col gap-2">
              {items.map((entry) => (
                <DraftRow
                  key={entry.key}
                  entry={entry}
                  onRemove={() => onRemove(entry.key)}
                  onQuantity={(q) => onQuantity(entry.key, q)}
                />
              ))}
            </ul>
            <div className="flex flex-col gap-1">
              <Label htmlFor="meal-type">Which meal?</Label>
              <NativeSelect
                id="meal-type"
                value={mealType}
                onChange={(e) => onMealType(e.target.value as MealType)}
              >
                {MEAL_ORDER.map((meal) => (
                  <option key={meal} value={meal}>
                    {MEAL_LABELS[meal]}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <p role="alert" className="min-h-5 text-sm text-destructive">
              {error}
            </p>
            <Button type="button" onClick={save} disabled={saving} className="self-start">
              {saving ? "Saving…" : "Save meal"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
