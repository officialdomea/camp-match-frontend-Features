import { beforeEach, describe, expect, it } from "vitest";
import { mockAuthProvider } from "./auth.mock-provider";
import type { MockGoogleAccount } from "../types/google-auth";

beforeEach(() => {
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => void data.clear(),
  } as Storage;

  Object.defineProperty(globalThis, "window", {
    value: { localStorage },
    configurable: true,
  });
});

describe("mock Google authentication flow", () => {
  it("sends a new Google user through the standard Camp Match verification gate", async () => {
    const session = await mockAuthProvider.signInWithGoogle();

    expect(session.user.email).toBe("google-user@campmatch.local");
    expect(session.user.role).toBeNull();
    expect(session.user.onboardingComplete).toBe(false);
    expect(session.user.emailVerified).toBe(false);
    expect(session.user.accountStatus).toBe("pending_verification");
  });

  it("recognizes a returning Google user with their existing role", async () => {
    await mockAuthProvider.signInWithGoogle();
    await mockAuthProvider.selectRole("owner");
    await mockAuthProvider.verifyAccount({ code: "123456" });

    const returningSession = await mockAuthProvider.signInWithGoogle();

    expect(returningSession.user.email).toBe("google-user@campmatch.local");
    expect(returningSession.user.role).toBe("owner");
    expect(returningSession.user.emailVerified).toBe(true);
  });

  it("creates a session from the selected mock Google profile", async () => {
    const account: MockGoogleAccount = {
      id: "google_demo_selected",
      fullName: "Sam Example",
      email: "sam@example.test",
      picture: "https://example.test/sam.jpg",
    };

    const session = await mockAuthProvider.signInWithGoogle({ kind: "mock", account });

    expect(session.user).toMatchObject({
      id: account.id,
      fullName: account.fullName,
      email: account.email,
      profileImageUrl: account.picture,
      emailVerified: true,
      role: null,
    });
  });
});
