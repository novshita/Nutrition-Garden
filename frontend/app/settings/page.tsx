"use client";

import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { AccountCard } from "@/components/settings/account-card";
import { ProfileSettingsForm } from "@/components/settings/profile-settings-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useProfile } from "@/hooks/use-profile";
import { useSession } from "@/hooks/use-session";
import type { ProfileSummary } from "@/lib/types/api";

export default function SettingsPage() {
  const { user, loading, error, signOut } = useSession();
  const profile = useProfile(user !== null);
  const [updated, setUpdated] = useState<ProfileSummary | null>(null);
  const [note, setNote] = useState<string | null>(null);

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

  // Always edit from the latest saved details.
  const summary = updated ?? profile.data;

  return (
    <div className="page-rise mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-[clamp(16px,4vw,48px)]">
      <AppHeader onSignOut={signOut} />
      <div className="flex flex-col gap-3.5">
        <span className="eyebrow">Your details</span>
        <h1 className="display text-[clamp(40px,5vw,68px)]">Your <em>details</em></h1>
      </div>

      {note && (
        <p role="status" className="rounded-xl bg-accent p-4 text-sm text-accent-foreground">
          {note}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>About you</CardTitle>
          <CardDescription>
            Change anything you like. Only what you change is saved, and your calorie goal never changes
            unless you change it yourself.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileSettingsForm
            key={JSON.stringify(summary.profile)}
            summary={summary}
            onSaved={(next, message) => {
              setUpdated(next);
              // The form remounts on a real change, so the confirmation lives here, not in the form.
              setNote(message ? `Saved 🌱 ${message}` : "Saved 🌱");
            }}
          />
        </CardContent>
      </Card>

      <AccountCard user={user} />
    </div>
  );
}
