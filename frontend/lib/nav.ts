/**
 * Pages shown in the header. `primary` ones are the main tabs; the rest live under "More".
 * Each new screen adds an entry here.
 */
export const NAV_ITEMS: { href: string; label: string; primary?: boolean }[] = [
  { href: "/", label: "Today", primary: true },
  { href: "/food", label: "Food", primary: true },
  { href: "/workouts", label: "Workouts", primary: true },
  { href: "/calendar", label: "Calendar", primary: true },
  { href: "/weight", label: "Weight", primary: true },
  { href: "/fairy", label: "Fairy", primary: true },
  { href: "/track", label: "Check-in" },
  { href: "/garden", label: "Garden" },
  { href: "/achievements", label: "Achievements" },
  { href: "/recipes", label: "Recipes" },
  { href: "/goals", label: "Calorie goal" },
  { href: "/memories", label: "Memories" },
  { href: "/settings", label: "Settings" },
];
