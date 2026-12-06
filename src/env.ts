import "server-only";
import { z } from "zod";

/**
 * Environment variables, checked once at startup so a misconfigured
 * deployment fails loudly instead of misbehaving later.
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** Public URL of the site, used for canonical links, the sitemap and social cards. */
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  /**
   * Where booking requests are sent, as a JSON POST. Any webhook receiver works
   * (Slack, Zapier, Make, a CRM, your own API). Required in production.
   */
  BOOKING_WEBHOOK_URL: z.url().optional(),
});

const parsed = schema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  BOOKING_WEBHOOK_URL: process.env.BOOKING_WEBHOOK_URL || undefined,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(parsed.error)}\nSee .env.example.`,
  );
}

export const env = parsed.data;
