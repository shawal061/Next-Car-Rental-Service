"use client";

import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";

export function MobileMenu({
  links,
  phone,
  tel,
}: {
  links: { href: string; label: string }[];
  phone: string;
  tel: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuId = useId();

  // Close after navigating.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        className="-mr-2 inline-flex size-11 items-center justify-center rounded-md"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>

      <nav
        id={menuId}
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-16 border-b border-concrete-line bg-white px-4 pb-6 shadow-lg"
      >
        <ul className="divide-y divide-concrete-line text-lg font-semibold">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="block py-4" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href={`tel:${tel}`}
          className="mt-2 inline-flex items-center gap-2 py-2 text-lg font-bold text-highway"
        >
          <Phone aria-hidden className="size-5" />
          {phone}
        </a>
      </nav>
    </div>
  );
}
