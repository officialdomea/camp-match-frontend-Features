import { useState } from "react";
import type { MockGoogleAccount } from "../types/google-auth";

export function GoogleAccountCard({
  account,
  onSelect,
  disabled = false,
}: {
  account: MockGoogleAccount;
  onSelect: () => void;
  disabled?: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(!account.picture);
  const initials = account.fullName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60"
      onClick={onSelect}
      disabled={disabled}
      aria-label={`Continue as ${account.fullName}, ${account.email}`}
    >
      {imageFailed ? (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
          {initials}
        </span>
      ) : (
        <img
          src={account.picture}
          alt=""
          className="size-10 shrink-0 rounded-full object-cover"
          onError={() => setImageFailed(true)}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">
          {account.fullName}
        </span>
        <span className="block truncate text-sm text-muted-foreground">{account.email}</span>
      </span>
    </button>
  );
}
