"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <h1 className="text-3xl font-extrabold">This page didn&apos;t load</h1>
      <p className="mt-3 text-lg text-asphalt-muted">
        Something went wrong on our side. Try again, or call {siteConfig.contact.phone} to book by
        phone.
      </p>
      {error.digest && (
        <p className="mt-2 text-sm text-asphalt-muted">Error reference: {error.digest}</p>
      )}
      <Button onClick={reset} className="mt-8">
        Try again
      </Button>
    </div>
  );
}
