import { describe, expect, it, vi } from "vitest";
import { generateReference, submitBooking, type BookingPayload } from "./service";

const today = "2026-12-07";

const input = {
  vehicleSlug: "toyota-corolla",
  pickupLocation: "airport",
  returnLocation: "airport",
  pickupDate: "2026-12-10",
  returnDate: "2026-12-17",
  extras: ["child-seat"],
  name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "+1 555 0123",
  driverAge: "on",
  notes: "Arriving on the late flight",
  website: "",
};

function setup() {
  const deliver = vi.fn<(payload: BookingPayload) => Promise<void>>().mockResolvedValue();
  const deps = {
    today,
    deliver,
    makeReference: () => "NCR-TEST01",
    now: () => new Date("2026-12-07T12:00:00Z"),
  };
  return { deliver, deps };
}

describe("submitBooking", () => {
  it("delivers a valid request with a quote calculated on the server", async () => {
    const { deliver, deps } = setup();
    const result = await submitBooking(input, deps);

    expect(result).toMatchObject({ ok: true, reference: "NCR-TEST01" });
    expect(deliver).toHaveBeenCalledOnce();
    const payload = deliver.mock.calls[0][0];
    expect(payload).toMatchObject({
      reference: "NCR-TEST01",
      submittedAt: "2026-12-07T12:00:00.000Z",
      vehicle: { slug: "toyota-corolla", name: "Toyota Corolla", dailyRate: 49 },
      rental: { pickupDate: "2026-12-10", returnDate: "2026-12-17", days: 7 },
      customer: { name: "Ada Lovelace", email: "ada@example.com" },
    });
    // 7 days x $49 = $343, 10% weekly discount = $34.30, child seat 7 x $6 = $42
    expect(payload.quote.totalCents).toBe(34_300 - 3_430 + 4_200);
  });

  it("returns field errors and delivers nothing when the input is invalid", async () => {
    const { deliver, deps } = setup();
    const result = await submitBooking({ ...input, email: "nope", returnDate: "2026-12-09" }, deps);

    expect(result.ok).toBe(false);
    if (result.ok || result.kind !== "invalid") throw new Error("expected invalid");
    expect(Object.keys(result.fieldErrors).sort()).toEqual(["email", "returnDate"]);
    expect(deliver).not.toHaveBeenCalled();
  });

  it("rejects a car that is not in the fleet", async () => {
    const { deliver, deps } = setup();
    const result = await submitBooking({ ...input, vehicleSlug: "batmobile" }, deps);
    expect(result).toMatchObject({ ok: false, kind: "invalid" });
    expect(deliver).not.toHaveBeenCalled();
  });

  it("pretends to accept spam without delivering it", async () => {
    const { deliver, deps } = setup();
    const result = await submitBooking({ ...input, website: "http://spam.example" }, deps);
    expect(result.ok).toBe(true);
    expect(deliver).not.toHaveBeenCalled();
  });

  it("reports a delivery failure without losing the reason", async () => {
    const { deliver, deps } = setup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    deliver.mockRejectedValueOnce(new Error("webhook returned 500"));

    const result = await submitBooking(input, deps);

    expect(result).toMatchObject({ ok: false, kind: "failed" });
    expect(error).toHaveBeenCalledWith(expect.stringContaining("NCR-TEST01"), expect.any(Error));
  });
});

describe("generateReference", () => {
  it("makes short, unambiguous references", () => {
    const refs = Array.from({ length: 200 }, generateReference);
    for (const ref of refs) expect(ref).toMatch(/^NCR-[2-9A-HJ-NP-Z]{6}$/);
    expect(new Set(refs).size).toBe(refs.length);
  });
});
