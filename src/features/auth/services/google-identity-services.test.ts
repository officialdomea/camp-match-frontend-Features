import { describe, expect, it, vi } from "vitest";
import {
  createGoogleAccountChooserClient,
  type GoogleIdentityServices,
  type GoogleTokenClientOptions,
} from "./google-identity-services";

describe("Google account chooser client", () => {
  it("requests select_account through Google Identity Services", () => {
    const capturedOptions: { current: GoogleTokenClientOptions | null } = { current: null };
    const requestAccessToken = vi.fn();
    const callback: GoogleTokenClientOptions["callback"] = vi.fn();
    const errorCallback: GoogleTokenClientOptions["error_callback"] = vi.fn();
    const google: GoogleIdentityServices = {
      oauth2: {
        initTokenClient(options) {
          capturedOptions.current = options;
          return { requestAccessToken };
        },
      },
    };

    const client = createGoogleAccountChooserClient(
      google,
      "test-client-id",
      callback,
      errorCallback,
    );

    expect(capturedOptions.current).toMatchObject({
      client_id: "test-client-id",
      scope: "openid email profile",
      prompt: "select_account",
    });
    expect(capturedOptions.current?.callback).toBe(callback);
    expect(capturedOptions.current?.error_callback).toBe(errorCallback);
    client.requestAccessToken();
    expect(requestAccessToken).toHaveBeenCalledOnce();
  });
});
