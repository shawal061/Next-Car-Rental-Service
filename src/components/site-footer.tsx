import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "./logo";

export function SiteFooter() {
  const { contact, locations, name } = siteConfig;
  const tel = contact.phone.replace(/[^\d+]/g, "");

  return (
    <footer id="contact" data-surface="dark" className="bg-asphalt text-white">
      <div aria-hidden className="lane-line h-1.5" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-white/75">{siteConfig.description}</p>
        </div>

        <div>
          <h2 className="font-bold">Talk to the rental desk</h2>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              <a href={`tel:${tel}`} className="rounded-sm hover:text-white">
                {contact.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className="rounded-sm hover:text-white">
                {contact.email}
              </a>
            </li>
            <li>{contact.hours}</li>
          </ul>
        </div>

        <div>
          <h2 className="font-bold">Pickup points</h2>
          <ul className="mt-3 space-y-2 text-white/80">
            {locations.map((l) => (
              <li key={l.id}>{l.name}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-white/70 sm:px-6">
          <p>
            © {new Date().getFullYear()} {name}
          </p>
          <nav aria-label="Footer">
            <ul className="flex gap-6">
              <li>
                <Link href="/cars" className="rounded-sm hover:text-white">
                  Our cars
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="rounded-sm hover:text-white">
                  How renting works
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
