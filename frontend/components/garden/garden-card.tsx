import { ProgressBar } from "@/components/ui/progress-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Garden, GrowthAction } from "@/lib/types/api";

const ACTION_LABELS: Record<GrowthAction, string> = {
  FOOD_LOGGED: "Logged food",
  CALORIE_TARGET_MET: "Nourished well",
  WORKOUT_COMPLETED: "Moved your body",
  STEPS_LOGGED: "Counted steps",
  WATER_LOGGED: "Drank water",
  SLEEP_LOGGED: "Noted your sleep",
  MOOD_LOGGED: "Checked in with your mood",
  WEIGHT_LOGGED: "Logged your weight",
};

/** The bunny's stage: how far along it is, and what grew the garden today. */
export function GardenCard({ garden }: { garden: Garden }) {
  const { growth_points, next_stage_at_points, points_to_next_stage } = garden;
  const previousThreshold = next_stage_at_points === null ? null : stageStart(garden);
  const progress =
    next_stage_at_points === null || previousThreshold === null
      ? 100
      : Math.round(
          ((growth_points - previousThreshold) / (next_stage_at_points - previousThreshold)) * 100,
        );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <span className="tag">Stage {garden.growth_stage}</span>
          <CardDescription>{growth_points} growth points</CardDescription>
        </div>
        <CardTitle>{garden.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div>
          <ProgressBar value={progress} label="Progress to the next garden stage" />
          <p className="mt-2 text-sm text-muted-foreground">
            {points_to_next_stage === null
              ? "Your garden is in full bloom."
              : `${points_to_next_stage} more to reach the next stage.`}
          </p>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-primary">Today in your garden</p>
          {garden.today_actions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing yet today, and that&apos;s perfectly fine. 🌱
            </p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {garden.today_actions.map((action) => (
                <li key={action} className="tag animate-in zoom-in-90 fade-in-0 duration-500">
                  {ACTION_LABELS[action]}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// The points where the current stage began, derived from the next threshold the API reports.
const STAGE_THRESHOLDS = [0, 50, 150, 300, 500];
function stageStart(garden: Garden): number {
  return STAGE_THRESHOLDS[Math.max(0, garden.growth_stage - 1)] ?? 0;
}
