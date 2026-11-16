import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { LandingNav } from "@/components/landing/landing-nav";
import { LandingSections } from "@/components/landing/sections";

export const metadata: Metadata = {
  title: "Nutrition Garden: nourish yourself, watch it bloom",
  description:
    "Gentle, AI-guided calorie tracking for healthy weight gain, with a bunny who evolves and a fairy who never keeps score.",
};

/** The page signed-out visitors see at "/" (see proxy.ts). */
export default function WelcomePage() {
  return (
    <main className="landing">
      <LandingNav />
      <Hero />
      <LandingSections />
    </main>
  );
}
