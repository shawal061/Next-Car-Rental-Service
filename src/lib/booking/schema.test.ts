import { describe, expect, it } from "vitest";
import { z } from "zod";
import { createBookingSchema, formDataToBookingInput } from "./schema";

const today = "2026-12-07";
const schema = createBookingSchema(today);

const valid = {
  vehicleSlug: "toyota-corolla",
  pickupLocation: "airport",
  returnLocation: "city-centre",
  pickupDate: "2026-12-10",
  returnDate: "2026-12-14",
  extras: ["child-seat"],
  name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "+1 555 0123",
  driverAge: "on",
  notes: "",
  website: "",
};

function fieldErrors(input: unknown) {
  const result = schema.safeParse(input);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

describe("booking schema", () => {
  it("accepts a complete request", () => {
    const result = schema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.days).toBe(4);
  });

  it("allows picking up today", () => {
    expect(schema.safeParse({ ...valid, pickupDate: today }).success).toBe(true);
  });

  it("rejects a pickup date in the past", () => {
    expect(fieldErrors({ ...valid, pickupDate: "2026-12-06" }).pickupDate).toBeDefined();
  });

  it("requires the return date to be after the pickup date", () => {
    expect(fieldErrors({ ...valid, returnDate: valid.pickupDate }).returnDate).toBeDefined();
  });

  it("rejects rentals longer than the maximum", () => {
    expect(fieldErrors({ ...valid, returnDate: "2027-01-30" }).returnDate).toBeDefined();
  });

  it("rejects unknown locations and extras", () => {
    const errors = fieldErrors({ ...valid, pickupLocation: "moon", extras: ["jetpack"] });
    expect(errors.pickupLocation).toBeDefined();
    expect(errors.extras).toBeDefined();
  });

  it("validates contact details", () => {
    const errors = fieldErrors({ ...valid, name: " ", email: "not-an-email", phone: "12" });
    expect(Object.keys(errors).sort()).toEqual(["email", "name", "phone"]);
  });

  it("requires the driver age confirmation", () => {
    expect(fieldErrors({ ...valid, driverAge: undefined }).driverAge).toBeDefined();
  });

  it("rejects submissions that fill the hidden spam trap", () => {
    expect(schema.safeParse({ ...valid, website: "http://spam.example" }).success).toBe(false);
  });
});

describe("formDataToBookingInput", () => {
  it("collects repeated extras into a list", () => {
    const form = new FormData();
    form.append("name", "Ada");
    form.append("extras", "child-seat");
    form.append("extras", "full-protection");
    expect(formDataToBookingInput(form)).toMatchObject({
      name: "Ada",
      extras: ["child-seat", "full-protection"],
    });
  });
});
