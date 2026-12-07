import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { googleAuthService } from "./google-auth.service";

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

describe("frontend-only Google account selection", () => {
  it("loads the selected profile from Google's userinfo endpoint and creates a local preview session", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          sub: "google-subject-123",
          name: "Sam Example",
          email: "sam@example.com",
          email_verified: true,
          picture: "https://example.com/sam.jpg",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const session = await googleAuthService.authenticate("google-access-token");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://openidconnect.googleapis.com/v1/userinfo",
      expect.objectContaining({
        headers: { Authorization: "Bearer google-access-token" },
      }),
    );
    expect(session.user).toMatchObject({
      fullName: "Sam Example",
      email: "sam@example.com",
      profileImageUrl: "https://example.com/sam.jpg",
      emailVerified: true,
    });
    expect(session.accessToken).toBe("frontend-google-preview-token");
    expect(window.localStorage.getItem("campmatch.session")).not.toContain("google-access-token");
    expect(fetchMock.mock.calls.every(([url]) => !String(url).startsWith("/api/"))).toBe(true);
  });

  it("rejects invalid profile responses without creating a local session", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(googleAuthService.authenticate("invalid-access-token")).rejects.toThrow(
      "Google could not provide this account's profile.",
    );
    expect(window.localStorage.getItem("campmatch.session")).toBeNull();
  });

  it("rejects an empty access token without making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(googleAuthService.authenticate("  ")).rejects.toThrow(
      "Google did not return an access token.",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
