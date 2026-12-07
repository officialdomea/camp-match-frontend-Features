export type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

export type GoogleTokenClientError = {
  type: "popup_failed_to_open" | "popup_closed" | "unknown";
};

export type GoogleTokenClientOptions = {
  client_id: string;
  scope: string;
  prompt: "select_account";
  callback: (response: GoogleTokenResponse) => void;
  error_callback: (error: GoogleTokenClientError) => void;
};

export type GoogleIdentityServices = {
  oauth2: {
    initTokenClient: (options: GoogleTokenClientOptions) => { requestAccessToken: () => void };
  };
};

declare global {
  interface Window {
    google?: {
      accounts: GoogleIdentityServices;
    };
  }
}

let googleScriptPromise: Promise<GoogleIdentityServices> | null = null;

export function loadGoogleIdentityServices(): Promise<GoogleIdentityServices> {
  const google = window.google?.accounts;
  if (google?.oauth2) return Promise.resolve(google);
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise<GoogleIdentityServices>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const loadedGoogle = window.google?.accounts;
      if (loadedGoogle?.oauth2) {
        resolve(loadedGoogle);
      } else {
        googleScriptPromise = null;
        reject(new Error("Google Identity Services did not initialize."));
      }
    };
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error("Google Identity Services could not be loaded."));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export function createGoogleAccountChooserClient(
  google: GoogleIdentityServices,
  clientId: string,
  callback: GoogleTokenClientOptions["callback"],
  errorCallback: GoogleTokenClientOptions["error_callback"],
) {
  return google.oauth2.initTokenClient({
    client_id: clientId,
    scope: "openid email profile",
    prompt: "select_account",
    callback,
    error_callback: errorCallback,
  });
}
