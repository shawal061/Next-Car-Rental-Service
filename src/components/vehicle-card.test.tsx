import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getVehicleBySlug } from "@/lib/fleet/repository";
import { VehicleCard } from "./vehicle-card";

const corolla = getVehicleBySlug("toyota-corolla")!;

describe("VehicleCard", () => {
  it("shows the daily rate and links to the car", () => {
    render(<VehicleCard vehicle={corolla} />);
    expect(screen.getByRole("heading", { name: "Toyota Corolla" })).toBeInTheDocument();
    expect(screen.getByText("$49")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Toyota Corolla" })).toHaveAttribute(
      "href",
      "/cars/toyota-corolla",
    );
  });

  it("shows the trip total and carries the trip to the car page", () => {
    render(
      <VehicleCard
        vehicle={corolla}
        trip={{ location: "airport", from: "2026-12-10", to: "2026-12-17", days: 7 }}
      />,
    );
    // 7 x $49 = $343, less the 10% weekly discount
    expect(screen.getByText("$308.70")).toBeInTheDocument();
    expect(screen.getByText("for 7 days")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Toyota Corolla" })).toHaveAttribute(
      "href",
      "/cars/toyota-corolla?location=airport&from=2026-12-10&to=2026-12-17",
    );
  });
});
