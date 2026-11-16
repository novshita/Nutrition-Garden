"use client";

import { AppHeader } from "@/components/app-header";
import { ScheduleEditor } from "@/components/workouts/schedule-editor";
import { SessionForm } from "@/components/workouts/session-form";
import { SessionList } from "@/components/workouts/session-list";
import { TemplateFormView } from "@/components/workouts/template-form";
import { TemplateList } from "@/components/workouts/template-list";
import { useApi } from "@/hooks/use-api";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import type { ScheduleDay, WorkoutSession, WorkoutTemplate } from "@/lib/types/api";

export default function WorkoutsPage() {
  const { user, loading, error, signOut } = useSession();
  const profile = useProfile(user !== null);
  const ready = profile.data !== null;
  const templates = useApi<WorkoutTemplate[]>(ready ? "/workouts/templates" : null);
  const schedule = useApi<ScheduleDay[]>(ready ? "/workouts/schedule" : null);
  const sessions = useApi<WorkoutSession[]>(ready ? "/workouts/sessions?limit=10" : null);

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

  const timeZone = profile.data.profile.timezone;
  const failure = templates.error ?? schedule.error ?? sessions.error;

  return (
    <div className="page-rise mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-[clamp(16px,4vw,48px)]">
      <AppHeader onSignOut={signOut} />
      <div className="flex flex-col gap-3.5">
        <span className="eyebrow">Home workouts · no equipment needed</span>
        <h1 className="display text-[clamp(40px,5vw,68px)]"><em>Workouts</em></h1>
        <p className="lead">Your week, your routine. Everything here is bodyweight, and the schedule is yours to change.</p>
      </div>

      <div className="flex flex-col gap-7 lg:block lg:columns-2 lg:gap-7 lg:[&>*]:mb-7 lg:[&>*]:break-inside-avoid">
      {failure && <p className="text-destructive">{failure.message}</p>}

      {templates.data && schedule.data && (
        // key: rebuild the editor after the templates or saved plan change, so it shows what's saved.
        <ScheduleEditor
          key={`${templates.data.length}-${JSON.stringify(schedule.data)}`}
          schedule={schedule.data}
          templates={templates.data}
          onSaved={schedule.reload}
        />
      )}
      {templates.data && (
        <TemplateList
          templates={templates.data}
          onChanged={() => {
            // An edit or delete can change the plan and what the history shows.
            templates.reload();
            schedule.reload();
            sessions.reload();
          }}
        />
      )}
      <TemplateFormView onSaved={templates.reload} />
      {templates.data && (
        <SessionForm key={JSON.stringify(templates.data)} templates={templates.data} timeZone={timeZone} onSaved={sessions.reload} />
      )}
      {sessions.data && <SessionList sessions={sessions.data} timeZone={timeZone} onChanged={sessions.reload} />}
      </div>
    </div>
  );
}
