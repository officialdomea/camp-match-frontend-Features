import { authConfig } from "./auth.config";
import { authService } from "./auth.service";
import type { GoogleAuthRequest, MockGoogleAccount } from "../types/google-auth";

export const mockGoogleAccounts: MockGoogleAccount[] = [
  {
    id: "google_demo_ava",
    fullName: "Ava Johnson",
    email: "ava.johnson@example.test",
    picture: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    id: "google_demo_david",
    fullName: "David Okafor",
    email: "david.okafor@example.test",
    picture: "https://randomuser.me/api/portraits/men/32.jpg",
  },
];

export const googleAuthService = {
  async authenticate(request: GoogleAuthRequest) {
    if (authConfig.googleAuthMode === "mock" && request.kind !== "mock") {
      throw new Error("Mock Google sign-in requires a demo account selection.");
    }
    return authService.signInWithGoogle(request);
  },
};
