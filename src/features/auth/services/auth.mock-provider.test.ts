import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFrontendGoogleSession, mockAuthProvider } from "./auth.mock-provider";
import type { GoogleProfile } from "../types/google-auth";

const profile: GoogleProfile = {
  subject: "google-subject-123",
  fullName: "Sam Example",
  email: "sam@example.com",
  emailVerified: true,
  picture: "https://example.com/sam.jpg",
};

beforeEach(() => {
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => void data.clear(),
  } as Storage;

  vi.stubGlobal("window", { localStorage });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("frontend Google preview session", () => {
  it("uses the selected Google profile without storing its credential", async () => {
    const session = await createFrontendGoogleSession(profile);
    const storedSession = window.localStorage.getItem("campmatch.session");

    expect(session.user).toMatchObject({
      id: "google_preview_google-subject-123",
      fullName: profile.fullName,
      email: profile.email,
      profileImageUrl: profile.picture,
      emailVerified: true,
      role: null,
    });
    expect(session.accessToken).toBe("frontend-google-preview-token");
    expect(storedSession).not.toContain("google-access-token");
  });

  it("retains the selected role for the same Google subject", async () => {
    await createFrontendGoogleSession(profile);
    await mockAuthProvider.selectRole("owner");

    const returningSession = await createFrontendGoogleSession(profile);

    expect(returningSession.user.role).toBe("owner");
  });
});
