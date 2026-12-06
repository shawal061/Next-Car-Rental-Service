import Link from "next/link";
import { cn } from "@/lib/cn";

export function Pagination({
  page,
  pageCount,
  hrefForPage,
}: {
  page: number;
  pageCount: number;
  hrefForPage: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const linkClass =
    "inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-3 font-bold";

  return (
    <nav aria-label="Pages" className="mt-10">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {page > 1 && (
          <li>
            <Link href={hrefForPage(page - 1)} className={cn(linkClass, "hover:bg-concrete")}>
              Previous
            </Link>
          </li>
        )}
        {pages.map((p) => (
          <li key={p}>
            <Link
              href={hrefForPage(p)}
              aria-current={p === page ? "page" : undefined}
              aria-label={`Page ${p}`}
              className={cn(linkClass, p === page ? "bg-asphalt text-white" : "hover:bg-concrete")}
            >
              {p}
            </Link>
          </li>
        ))}
        {page < pageCount && (
          <li>
            <Link href={hrefForPage(page + 1)} className={cn(linkClass, "hover:bg-concrete")}>
              Next
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
