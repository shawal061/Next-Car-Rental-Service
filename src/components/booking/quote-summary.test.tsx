import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { calculateQuote } from "@/lib/pricing";
import { QuoteSummary } from "./quote-summary";

describe("QuoteSummary", () => {
  it("asks for dates when there is no quote", () => {
    render(<QuoteSummary quote={null} />);
    expect(screen.getByText("Choose your dates to see the total price.")).toBeInTheDocument();
  });

  it("itemises the car, discount and extras", () => {
    const quote = calculateQuote({ dailyRate: 50, days: 7, extras: ["full-protection"] });
    render(<QuoteSummary quote={quote} />);

    expect(screen.getByText("$50 × 7 days")).toBeInTheDocument();
    expect(screen.getByText("−$35")).toBeInTheDocument();
    expect(screen.getByText("Full protection")).toBeInTheDocument();
    // 350 - 35 + 7 x 18
    expect(screen.getByText("$441")).toBeInTheDocument();
  });

  it("leaves the discount out for short rentals", () => {
    render(<QuoteSummary quote={calculateQuote({ dailyRate: 50, days: 2, extras: [] })} />);
    expect(screen.queryByText(/Weekly discount/)).not.toBeInTheDocument();
  });
});
