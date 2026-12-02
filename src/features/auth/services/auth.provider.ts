import type {
  AuthUser,
  LoginPayload,
  OnboardingPayload,
  RegisterPayload,
  Session,
  UserRole,
  VerifyPayload,
} from "@/types/auth";
import type { ProfileUpdateInput } from "@/types/profile";
import type { GoogleAuthInput } from "../types/google-auth";

/**
 * The contract every auth data source must satisfy. Swapping the mock for the
 * FastAPI client means swapping the provider — no UI component changes.
 */
export type AuthProvider = {
  getCurrentUser(): Promise<AuthUser | null>;
  getSession(): Promise<Session | null>;
  getAccessToken(): string | null;
  refreshSession(): Promise<Session>;
  clearSession(): Promise<void>;
  signInWithGoogle(request?: GoogleAuthInput): Promise<Session>;
  login(payload: LoginPayload): Promise<Session>;
  register(payload: RegisterPayload): Promise<Session>;
  verifyAccount(payload: VerifyPayload): Promise<AuthUser>;
  resendVerificationCode(): Promise<void>;
  selectRole(role: UserRole): Promise<AuthUser>;
  completeOnboarding(payload: OnboardingPayload): Promise<AuthUser>;
  updateUserProfile(input: ProfileUpdateInput): Promise<AuthUser>;
  updateProfilePhoto(file: File): Promise<AuthUser>;
  logout(): Promise<void>;
};
