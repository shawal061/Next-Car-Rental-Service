# Before launch: what the client needs to provide or confirm

The site works end to end, but some content is placeholder and some business rules were assumed.
Each item names where it lives, so changing it is a one-file edit.

## Must provide

- [ ] **Business name and logo.** Placeholder: "Next Car Rental" and a sign-shaped mark.
      `src/config/site.ts`, `src/components/logo.tsx`, `src/app/icon.svg`.
- [ ] **Phone, email and opening hours.** Placeholders use reserved example values (`+1 555 0100`,
      `bookings@example.com`). `src/config/site.ts`.
- [ ] **Pickup points.** Placeholder: airport terminal, city centre, central station. Add addresses
      if customers need them. `src/config/site.ts`.
- [ ] **The real fleet.** The 18 cars are realistic examples, not the client's cars. Makes, models,
      prices, features and descriptions. `src/lib/fleet/data.ts`.
- [ ] **Photos of the fleet.** Cars are shown as drawings until then. Photos taken on a plain
      background, side-on, work best with the current layout.
- [ ] **Where booking requests should go.** A webhook URL for Slack, Zapier, Make, a CRM or an
      in-house system: set `BOOKING_WEBHOOK_URL`. Production won't accept bookings until it's set.
- [ ] **Domain**, set as `NEXT_PUBLIC_SITE_URL`.

## Must confirm

- [ ] **Time zone** of the rental desk, which decides what "today" means. Assumed `America/New_York`.
- [ ] **Currency and locale.** Assumed US dollars, `en-US`.
- [ ] **Minimum driver age** (assumed 21) and **security deposit** (assumed $300).
- [ ] **Weekly discount** (assumed 10% off the car for 7 days or more) and **online booking limit**
      (assumed 30 days).
- [ ] **Extras and their daily prices**: full protection $18, additional driver $8, child seat $6.
      `src/lib/pricing.ts`.
- [ ] **One-way rentals.** The site says cars can be returned to a different pickup point, with no
      extra charge.
- [ ] **"Pay at the desk."** The site says nothing is charged online.

## Legal (needs the client's lawyer, not a developer)

- [ ] Privacy policy: the booking form collects names, emails and phone numbers and sends them to
      the webhook.
- [ ] Rental terms and conditions, including cancellation.
- [ ] Cookie notice if analytics are added. The site sets no cookies today.

## Optional next steps

- Analytics (privacy-friendly options such as Plausible need no cookie banner).
- Rate limiting on booking requests (needs a shared store such as Redis on serverless hosts).
- Real availability, by connecting the fleet repository to the client's booking system.
- Online payment or deposits (Stripe), once the client decides on a payment policy.
- A content-security policy with nonces.
