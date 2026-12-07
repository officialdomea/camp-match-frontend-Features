import type { GoogleProfile } from "../types/google-auth";
import { createFrontendGoogleSession } from "./auth.mock-provider";

const GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function readPicture(value: unknown): string | undefined {
  const picture = readString(value);
  if (!picture) return undefined;
  try {
    const url = new URL(picture);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export const googleAuthService = {
  async authenticate(accessToken: string) {
    if (!accessToken.trim()) {
      throw new Error("Google did not return an access token. Please try again.");
    }

    let response: Response;
    try {
      response = await fetch(GOOGLE_USERINFO_URL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch {
      throw new Error(
        "Could not reach Google to load the selected account. Check your connection.",
      );
    }

    if (!response.ok) {
      throw new Error("Google could not provide this account's profile. Please try again.");
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new Error("Google returned an unreadable account profile.");
    }

    if (!isRecord(payload)) {
      throw new Error("Google returned an invalid account profile.");
    }

    const subject = readString(payload["sub"]);
    const email = readString(payload["email"]);
    if (!subject || !email) {
      throw new Error("Google did not return the account identity needed for this preview.");
    }

    const picture = readPicture(payload["picture"]);
    const profile: GoogleProfile = {
      subject,
      fullName: readString(payload["name"]) ?? email,
      email,
      emailVerified: payload["email_verified"] === true,
      ...(picture ? { picture } : {}),
    };

    return createFrontendGoogleSession(profile);
  },
};
