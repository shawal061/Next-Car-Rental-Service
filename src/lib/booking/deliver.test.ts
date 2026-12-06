import { describe, expect, it, vi } from "vitest";
import { createDeliverer } from "./deliver";
import type { BookingPayload } from "./service";

const payload = { reference: "NCR-TEST01" } as BookingPayload;

describe("createDeliverer", () => {
  it("POSTs the request as JSON to the webhook", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(null, { status: 204 }));
    await createDeliverer({ webhookUrl: "https://hooks.example/booking", nodeEnv: "production" })(
      payload,
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://hooks.example/booking",
      expect.objectContaining({ method: "POST", body: JSON.stringify(payload) }),
    );
  });

  it("fails when the webhook answers with an error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope", { status: 500 }));
    await expect(
      createDeliverer({ webhookUrl: "https://hooks.example/booking", nodeEnv: "production" })(
        payload,
      ),
    ).rejects.toThrow("500");
  });

  it("refuses in production when no webhook is configured", async () => {
    await expect(createDeliverer({ nodeEnv: "production" })(payload)).rejects.toThrow(
      "BOOKING_WEBHOOK_URL",
    );
  });

  it("logs the request in development when no webhook is configured", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    await createDeliverer({ nodeEnv: "development" })(payload);
    expect(info).toHaveBeenCalledWith(expect.any(String), expect.stringContaining("NCR-TEST01"));
  });
});
