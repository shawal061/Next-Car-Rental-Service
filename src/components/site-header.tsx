import { Phone } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

export const navLinks = [
  { href: "/cars", label: "Our cars" },
  { href: "/#how-it-works", label: "How renting works" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader() {
  const tel = siteConfig.contact.phone.replace(/[^\d+]/g, "");

  return (
    <header className="sticky top-0 z-30 border-b border-concrete-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="rounded-md" aria-label={`${siteConfig.name}, home`}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 font-semibold">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="rounded-sm hover:text-highway">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={`tel:${tel}`}
          className="hidden items-center gap-2 rounded-md font-bold text-highway hover:text-highway-dark md:inline-flex"
        >
          <Phone aria-hidden className="size-4" />
          {siteConfig.contact.phone}
        </a>

        <MobileMenu links={navLinks} phone={siteConfig.contact.phone} tel={tel} />
      </div>
    </header>
  );
}
