import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  FileCheck2,
  Menu,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { CampMatchLogo } from "@/components/common/camp-match-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AdminSection = "issues" | "safety" | "verification" | "payments";

function NavigationContent({
  activeSection,
  onNavigate,
}: {
  activeSection: AdminSection;
  onNavigate?: () => void;
}) {
  const linkClass =
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors";
  const isActive = (section: AdminSection) => activeSection === section;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary-soft">
            <ShieldAlert className="size-5 text-primary" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold">Operations</p>
            <p className="text-xs text-muted-foreground">Admin workspace</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3" aria-label="Operations navigation">
        <p className="px-3 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Workspace
        </p>
        <Link
          to="/admin/issues"
          onClick={onNavigate}
          className={cn(
            linkClass,
            isActive("issues")
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          aria-current={isActive("issues") ? "page" : undefined}
        >
          <ShieldAlert className="size-4" aria-hidden="true" />
          Issues
          {isActive("issues") ? (
            <ChevronRight className="ml-auto size-4 opacity-70" aria-hidden="true" />
          ) : null}
        </Link>
        <Link
          to="/admin/safety"
          onClick={onNavigate}
          className={cn(
            linkClass,
            isActive("safety")
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          aria-current={isActive("safety") ? "page" : undefined}
        >
          <ShieldCheck className="size-4" aria-hidden="true" />
          Safety review
          {isActive("safety") ? (
            <ChevronRight className="ml-auto size-4 opacity-70" aria-hidden="true" />
          ) : null}
        </Link>
        <Link
          to="/admin/verifications"
          onClick={onNavigate}
          className={cn(
            linkClass,
            isActive("verification")
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          aria-current={isActive("verification") ? "page" : undefined}
        >
          <FileCheck2 className="size-4" aria-hidden="true" />
          Verification review
          {isActive("verification") ? (
            <ChevronRight className="ml-auto size-4 opacity-70" aria-hidden="true" />
          ) : null}
        </Link>
        <Link
          to="/admin/payments"
          onClick={onNavigate}
          className={cn(
            linkClass,
            isActive("payments")
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          aria-current={isActive("payments") ? "page" : undefined}
        >
          <CreditCard className="size-4" aria-hidden="true" />
          Payment review
          {isActive("payments") ? (
            <ChevronRight className="ml-auto size-4 opacity-70" aria-hidden="true" />
          ) : null}
        </Link>
        <p className="mt-4 rounded-xl border border-dashed border-border px-3 py-3 text-xs leading-relaxed text-muted-foreground">
          Other operations areas will be added in later frontend phases.
        </p>
      </nav>

      <div className="border-t border-border p-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Camp Match
        </Link>
        <p className="mt-3 px-3 text-[11px] text-muted-foreground">
          Frontend preview · Backend authorization required
        </p>
      </div>
    </div>
  );
}

export function AdminShell({
  activeSection,
  children,
}: {
  activeSection: AdminSection;
  children: ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sectionLabel =
    activeSection === "safety"
      ? "Safety review"
      : activeSection === "verification"
        ? "Verification review"
        : activeSection === "payments"
          ? "Payment review"
          : "Issues";

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={
              mobileNavOpen ? "Close operations navigation" : "Open operations navigation"
            }
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
          <Link to="/" className="flex items-center gap-2" aria-label="Camp Match">
            <CampMatchLogo className="size-9 shrink-0" />
            <span className="hidden text-base font-semibold tracking-tight sm:block">
              Camp Match
            </span>
          </Link>
          <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
            <ChevronRight className="size-4" aria-hidden="true" />
            <span>Operations</span>
            <ChevronRight className="size-4" aria-hidden="true" />
            <span className="font-medium text-foreground">{sectionLabel}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="rounded-full border border-amber-300/70 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              Backend required
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[1680px]">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 border-r border-border bg-sidebar lg:block">
          <NavigationContent activeSection={activeSection} />
        </aside>

        {mobileNavOpen ? (
          <div className="fixed inset-0 top-16 z-50 lg:hidden" role="presentation">
            <button
              type="button"
              className="absolute inset-0 bg-foreground/30"
              aria-label="Dismiss navigation overlay"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="relative h-full w-[min(18rem,85vw)] bg-sidebar shadow-xl">
              <NavigationContent
                activeSection={activeSection}
                onNavigate={() => setMobileNavOpen(false)}
              />
            </aside>
          </div>
        ) : null}

        <main id="main" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
