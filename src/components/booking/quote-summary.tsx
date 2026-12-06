import { siteConfig } from "@/config/site";
import { formatMoney, pluralize } from "@/lib/format";
import type { Quote } from "@/lib/pricing";

export function QuoteSummary({ quote }: { quote: Quote | null }) {
  const { securityDeposit, weeklyDiscountRate } = siteConfig.rental;

  return (
    <div aria-live="polite" className="rounded-lg bg-concrete p-4">
      {quote ? (
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt>
              {formatMoney(quote.dailyRateCents)} × {pluralize(quote.days, "day")}
            </dt>
            <dd>{formatMoney(quote.baseCents)}</dd>
          </div>
          {quote.discountCents > 0 && (
            <div className="flex justify-between gap-4 text-highway">
              <dt>Weekly discount ({Math.round(weeklyDiscountRate * 100)}%)</dt>
              <dd>−{formatMoney(quote.discountCents)}</dd>
            </div>
          )}
          {quote.extras.map((line) => (
            <div key={line.id} className="flex justify-between gap-4">
              <dt>{line.label}</dt>
              <dd>{formatMoney(line.totalCents)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-concrete-line pt-3 text-lg font-extrabold">
            <dt>Total</dt>
            <dd>{formatMoney(quote.totalCents)}</dd>
          </div>
        </dl>
      ) : (
        <p className="text-sm">Choose your dates to see the total price.</p>
      )}
      <p className="mt-3 text-sm text-asphalt-muted">
        You pay at the desk when you pick up the car. We also hold a{" "}
        {formatMoney(securityDeposit * 100)} deposit on your card.
      </p>
    </div>
  );
}
