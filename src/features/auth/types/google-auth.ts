export type MockGoogleAccount = {
  id: string;
  fullName: string;
  email: string;
  picture: string;
};

export type GoogleAuthRequest =
  { kind: "mock"; account: MockGoogleAccount } | { kind: "credential"; credential: string };

export type GoogleAuthInput = GoogleAuthRequest | string;
