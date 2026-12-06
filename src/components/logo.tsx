import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** A small highway sign with a road running into the distance. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect width="40" height="40" rx="9" fill="#0B6E4F" />
      <rect x="3" y="3" width="34" height="34" rx="6.5" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M17.5 31 19 10h2l1.5 21z" fill="#fff" />
      <path d="M19.75 13h.5v3h-.5zm-.2 6h.9v4h-.9zm-.25 7.5h1.4v3.5h-1.4z" fill="#F5C518" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-lg leading-none font-extrabold tracking-tight">{siteConfig.name}</span>
    </span>
  );
}
