import { env } from "@/lib/env";
import { apiAuthProvider } from "./auth.api-provider";
import { mockAuthProvider } from "./auth.mock-provider";
import type { AuthProvider } from "./auth.provider";
import type { GoogleAuthInput } from "../types/google-auth";
import { authConfig } from "./auth.config";

const provider: AuthProvider = env.useMockData ? mockAuthProvider : apiAuthProvider;

export const authService: AuthProvider = {
  getCurrentUser: () => provider.getCurrentUser(),
  getSession: () => provider.getSession(),
  getAccessToken: () => provider.getAccessToken(),
  refreshSession: () => provider.refreshSession(),
  clearSession: () => provider.clearSession(),
  signInWithGoogle: (request?: GoogleAuthInput) => {
    const googleProvider = authConfig.googleAuthMode === "mock" ? mockAuthProvider : provider;
    return googleProvider.signInWithGoogle(request);
  },
  login: (payload) => provider.login(payload),
  register: (payload) => provider.register(payload),
  verifyAccount: (payload) => provider.verifyAccount(payload),
  resendVerificationCode: () => provider.resendVerificationCode(),
  selectRole: (role) => provider.selectRole(role),
  completeOnboarding: (payload) => provider.completeOnboarding(payload),
  updateUserProfile: (input) => provider.updateUserProfile(input),
  updateProfilePhoto: (file) => provider.updateProfilePhoto(file),
  logout: () => provider.logout(),
};
