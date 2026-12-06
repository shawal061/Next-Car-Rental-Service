import type { BookingPayload } from "./service";

const TIMEOUT_MS = 10_000;

/**
 * Sends booking requests to the business. With BOOKING_WEBHOOK_URL set, each
 * request is POSTed there as JSON. Without it, development logs the request,
 * and production refuses, so no customer's request is silently dropped.
 */
export function createDeliverer(config: {
  webhookUrl?: string;
  nodeEnv: string;
}): (payload: BookingPayload) => Promise<void> {
  const { webhookUrl, nodeEnv } = config;

  if (webhookUrl) {
    return async (payload) => {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Booking webhook responded ${response.status} ${response.statusText}`);
      }
    };
  }

  if (nodeEnv === "production") {
    return async () => {
      throw new Error("BOOKING_WEBHOOK_URL is not set, so booking requests can't be delivered");
    };
  }

  return async (payload) => {
    console.info(
      "[booking] BOOKING_WEBHOOK_URL is not set; logging the request instead:\n%s",
      JSON.stringify(payload, null, 2),
    );
  };
}
