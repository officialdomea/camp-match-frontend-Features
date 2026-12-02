import logoUrl from "@/assets/Teal Home Connection Icon.png";

export function CampMatchLogo({ className }: { className?: string }) {
  return (
    <img
      src={logoUrl}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`object-contain ${className ?? ""}`}
    />
  );
}
