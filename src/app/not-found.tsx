import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <div className="road-sign mx-auto w-fit px-10 py-8" data-surface="dark">
        <p className="text-6xl font-black">404</p>
      </div>
      <h1 className="mt-10 text-3xl font-extrabold">This page doesn&apos;t exist</h1>
      <p className="mt-3 text-lg text-asphalt-muted">
        The link may be old, or the car may have left our fleet.
      </p>
      <ButtonLink href="/cars" className="mt-8">
        See all our cars
      </ButtonLink>
    </div>
  );
}
