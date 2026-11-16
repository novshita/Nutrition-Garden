"use client";

import { AppHeader } from "@/components/app-header";
import { NudgeBanner } from "@/components/dashboard/nudge-banner";
import { CaloriesCard } from "@/components/dashboard/calories-card";
import { DayTiles } from "@/components/dashboard/day-tiles";
import { ProteinWeekCard } from "@/components/dashboard/protein-week-card";
import { WorkoutCard } from "@/components/dashboard/workout-card";
import { KindActs } from "@/components/dashboard/kind-acts";
import { GardenCard } from "@/components/garden/garden-card";
import { GardenScene } from "@/components/garden/garden-scene";
import { Card, CardContent } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import { formatLongDate } from "@/lib/format";
import type { DayOverview, Garden, ProteinWeek } from "@/lib/types/api";

export default function HomePage() {
  const { user, loading, error, signOut } = useSession();
  const profile = useProfile(user !== null);
  const ready = profile.data !== null;
  const dashboard = useApi<DayOverview>(ready ? "/dashboard/today" : null);
  const garden = useApi<Garden>(ready ? "/garden" : null);
  const protein = useApi<ProteinWeek>(ready ? "/nutrition/protein/week" : null);

  if (loading || (!user && error?.status === 401)) {
    return <p className="m-auto text-muted-foreground">Opening your garden…</p>;
  }
  if (!user) {
    return <p className="m-auto text-destructive">{error?.message ?? "Something went wrong."}</p>;
  }
  if (profile.error && profile.error.status !== 404) {
    return <p className="m-auto text-destructive">{profile.error.message}</p>;
  }
  if (!profile.data) {
    return <p className="m-auto text-muted-foreground">Opening your garden…</p>;
  }

  const refresh = () => {
    dashboard.reload();
    garden.reload();
    protein.reload();
  };
  const day = dashboard.data;

  return (
    <div className="page-rise mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-[clamp(16px,4vw,48px)]">
      <AppHeader onSignOut={signOut} />

      <div className="grid items-start gap-9 lg:grid-cols-2">
        <Card>
          <CardContent className="flex flex-col gap-4">
            <GardenScene points={garden.data?.growth_points ?? 0} stage={garden.data?.growth_stage ?? 1} />
            {garden.data && (
              <div className="flex flex-wrap items-center gap-3 px-2">
                <span className="diary">
                  {garden.data.growth_stage >= 3
                    ? "A scarf and a crown. Your bunny is thriving."
                    : garden.data.growth_stage === 2
                      ? "Crown earned. A scarf waits at the next stage."
                      : "A quiet little seedling garden. It grows with you."}
                </span>
                <span className="tag">{garden.data.growth_points} growth points</span>
              </div>
            )}
          </CardContent>
        </Card>

        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-3.5">
            <span className="eyebrow">{day ? formatLongDate(day.date) : "Today"}</span>
            <h1 className="display text-[clamp(44px,5.4vw,76px)]">
              Hello, <em>{user.display_name}</em>
            </h1>
            <p className="lead">Soft progress, no pressure. Missing a day never takes a flower away.</p>
          </div>
          {day && <NudgeBanner today={day.date} />}
          {day ? (
            <CaloriesCard day={day} />
          ) : (
            <p className="text-muted-foreground">
              {dashboard.error ? dashboard.error.message : "Gathering today…"}
            </p>
          )}
          {garden.data && <GardenCard garden={garden.data} />}
        </section>
      </div>

      {garden.data && <KindActs garden={garden.data} />}

      {day && (
        <div className="grid items-start gap-7 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            {protein.data && (
              <ProteinWeekCard week={protein.data} unit={profile.data.profile.preferred_unit_system} />
            )}
            <WorkoutCard workout={day.workout} />
          </div>
          <DayTiles
            day={day}
            unit={profile.data.profile.preferred_unit_system}
            currentWeightKg={profile.data.current_weight_kg}
            onChange={refresh}
          />
        </div>
      )}
    </div>
  );
}
