import { env } from "@/lib/env";

export type GoogleAuthMode = "mock" | "google";

export const authConfig = {
  googleAuthMode: (env.googleAuthMode === "google" ? "google" : "mock") as GoogleAuthMode,
} as const;
