# Features

What the site does today. For the history of changes see [CHANGELOG.md](CHANGELOG.md); for what the
client still needs to supply see [docs/HANDOVER.md](docs/HANDOVER.md).

## For customers

### Find a car

| Feature        | Where            | Notes                                                                      |
| -------------- | ---------------- | -------------------------------------------------------------------------- |
| Trip search    | Home page sign   | Pickup point and dates. The return date stays after the pickup date.       |
| Car types      | Home page        | Six types, each with its number of cars and lowest daily price.            |
| Most requested | Home page        | Featured cars, set with `featured: true` in the fleet data.                |
| Catalogue      | `/cars`          | Every car, 9 to a page.                                                    |
| Trip prices    | Catalogue, cards | With dates chosen, each car shows its total including the weekly discount. |
| Search         | Catalogue        | Every word must match the make, model, type or fuel.                       |
| Filters        | Catalogue        | Type, fuel, gearbox, minimum seats, maximum daily price. Apply on change.  |
| Sorting        | Catalogue        | Recommended (featured first), price either way, most seats.                |

Filters, sorting, the page and the trip all live in the URL:

| Parameter                | Example                                          |
| ------------------------ | ------------------------------------------------ |
| `q`                      | `q=toyota hybrid`                                |
| `category` (repeatable)  | `category=suv&category=van`                      |
| `fuel` (repeatable)      | `fuel=electric`                                  |
| `transmission`           | `transmission=automatic`                         |
| `seats`                  | `seats=7` (at least)                             |
| `maxPrice`               | `maxPrice=80` (a day)                            |
| `sort`                   | `price-asc`, `price-desc`, `seats-desc`          |
| `page`                   | `page=2`                                         |
| `location`, `from`, `to` | `location=airport&from=2027-01-10&to=2027-01-14` |

Unknown or invalid values are ignored rather than shown as errors.

### Book a car

| Feature      | Notes                                                                               |
| ------------ | ----------------------------------------------------------------------------------- |
| Car page     | Drawing, specifications, included features, similar cars.                           |
| Booking form | Pickup and return points, dates, extras, driver details, notes.                     |
| Live quote   | Days × daily rate, weekly discount, each extra, total.                              |
| Validation   | Instant in the browser, repeated on the server, with messages that say what to fix. |
| Confirmation | A reference like `NCR-7K2QXM` and what happens next.                                |

Rules, all in `src/config/site.ts` and `src/lib/pricing.ts`:

| Rule            | Current value                                                     |
| --------------- | ----------------------------------------------------------------- |
| Rental length   | 1 to 30 days, booked online                                       |
| Earliest pickup | Today, in the rental desk's time zone                             |
| Weekly discount | 10% off the car for 7 days or more                                |
| Extras          | Full protection $18, additional driver $8, child seat $6, per day |
| Driver age      | At least 21, confirmed on the form                                |
| Deposit         | $300 held on the card at pickup                                   |
| Payment         | At the desk; nothing is charged online                            |

## For the business

| Feature            | Notes                                                                                |
| ------------------ | ------------------------------------------------------------------------------------ |
| Request delivery   | Each request is POSTed as JSON to `BOOKING_WEBHOOK_URL`.                             |
| Trustworthy prices | The server recalculates every quote; a tampered form can't change it.                |
| No lost requests   | Without a webhook, production refuses requests and asks customers to call.           |
| Spam protection    | A hidden field catches basic bots.                                                   |
| One place to edit  | Business details and rules in `src/config/site.ts`, cars in `src/lib/fleet/data.ts`. |

## Quality

| Area           | What's in place                                                                                                                                           |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accessibility  | Labelled fields, linked error messages, focus moved to errors, skip link, keyboard-friendly menu, reduced motion respected, automated WCAG 2.1 AA checks. |
| Search engines | Per-page titles and descriptions, canonical links, sitemap, robots.txt, social card image, real 404 status.                                               |
| Security       | Security headers, server-only environment validation, no third-party keys.                                                                                |
| Performance    | Server-rendered pages, static home page, self-hosted font, drawings instead of large images.                                                              |
| Tests          | 63 unit and component tests, 21 end-to-end tests on desktop and mobile.                                                                                   |
| Tooling        | CI on every pull request, Dependabot, Prettier, ESLint, a pre-commit hook.                                                                                |

## Known limitations

- **No availability.** Every car is shown as bookable; the rental desk confirms by email.
- **Drawings, not photos**, until the client supplies photos of their fleet.
- **No online payment.**
- **No rate limiting** on booking requests beyond the spam trap.
- **Placeholder business details** until the client provides them (see the handover list).
