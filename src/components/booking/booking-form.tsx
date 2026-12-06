"use client";

import { CheckCircle2 } from "lucide-react";
import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { z } from "zod";
import { requestBooking, type BookingFormState } from "@/app/cars/[slug]/actions";
import { Button } from "@/components/ui/button";
import { FieldError, Hint, Input, Label, Select, Textarea } from "@/components/ui/field";
import { siteConfig } from "@/config/site";
import { createBookingSchema, type BookingField } from "@/lib/booking/schema";
import { addDays, daysBetween, formatDate, isIsoDate } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { calculateQuote, extraOptions } from "@/lib/pricing";
import type { Trip } from "@/lib/trip";
import { QuoteSummary } from "./quote-summary";

type Errors = Partial<Record<BookingField, string[]>>;

const initialState: BookingFormState = null;

export function BookingForm({
  vehicle,
  trip,
  today,
}: {
  vehicle: { slug: string; name: string; dailyRate: number };
  trip: Trip;
  today: string;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const [state, dispatch, pending] = useActionState(requestBooking, initialState);
  const [clientErrors, setClientErrors] = useState<Errors | null>(null);

  const [values, setValues] = useState({
    pickupLocation: trip.location ?? siteConfig.locations[0].id,
    returnLocation: trip.location ?? siteConfig.locations[0].id,
    pickupDate: trip.from ?? addDays(today, 1),
    returnDate: trip.to ?? addDays(today, 4),
    extras: [] as string[],
    name: "",
    email: "",
    phone: "",
    notes: "",
    driverAge: false,
  });

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const quote = useMemo(() => {
    const { pickupDate, returnDate } = values;
    if (!isIsoDate(pickupDate) || !isIsoDate(returnDate)) return null;
    const days = daysBetween(pickupDate, returnDate);
    if (days < 1 || days > siteConfig.rental.maxDays) return null;
    return calculateQuote({ dailyRate: vehicle.dailyRate, days, extras: values.extras });
  }, [values, vehicle.dailyRate]);

  const serverErrors = state?.ok === false && state.kind === "invalid" ? state.fieldErrors : null;
  const errors: Errors = clientErrors ?? serverErrors ?? {};
  const succeeded = state?.ok === true;

  // After a failed attempt (and only then, not while typing), move focus to
  // the first field that needs fixing. Both dependencies change only on submit.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [clientErrors, state]);

  useEffect(() => {
    if (succeeded) confirmationRef.current?.focus();
  }, [succeeded]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input = {
      ...Object.fromEntries(formData),
      extras: formData.getAll("extras"),
    };
    // Same rules as the server, so mistakes show without a round trip.
    // The server checks everything again.
    const result = createBookingSchema(today).safeParse(input);
    if (!result.success) {
      setClientErrors(z.flattenError(result.error).fieldErrors as Errors);
      return;
    }
    setClientErrors(null);
    startTransition(() => dispatch(formData));
  }

  if (state?.ok) {
    return (
      <div className="rounded-xl border-2 border-highway p-6">
        <CheckCircle2 aria-hidden className="size-8 text-highway" />
        <h2 ref={confirmationRef} tabIndex={-1} className="mt-3 text-2xl font-extrabold">
          Request sent
        </h2>
        <p className="mt-2">
          Your reference is <strong className="text-lg">{state.reference}</strong>.
        </p>
        <p className="mt-3 text-asphalt-muted">
          We&apos;ll check the {vehicle.name} is free for{" "}
          {formatDate(values.pickupDate, siteConfig.locale)} to{" "}
          {formatDate(values.returnDate, siteConfig.locale)} and email{" "}
          <strong className="text-asphalt">{state.email}</strong> to confirm. Nothing is charged
          until you pick up the car.
        </p>
        {state.totalCents > 0 && (
          <p className="mt-3 font-bold">Quoted total: {formatMoney(state.totalCents)}</p>
        )}
        <p className="mt-4 text-sm text-asphalt-muted">
          Questions? Call {siteConfig.contact.phone} and give your reference.
        </p>
      </div>
    );
  }

  const field = (name: BookingField) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6">
      <input type="hidden" name="vehicleSlug" value={vehicle.slug} />

      {state?.ok === false && state.kind === "failed" && (
        <div role="alert" className="rounded-lg bg-signal-tint p-4 text-signal">
          <p className="font-bold">Your request didn&apos;t go through.</p>
          <p className="mt-1">
            Nothing was booked. Try again, or call {siteConfig.contact.phone} and we&apos;ll book it
            for you.
          </p>
        </div>
      )}
      <FieldError id={`${id}-vehicleSlug-error`} messages={errors.vehicleSlug} />

      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-extrabold">Your trip</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor={`${id}-pickupLocation`}>Pick up at</Label>
            <Select
              {...field("pickupLocation")}
              value={values.pickupLocation}
              onChange={(e) => {
                const location = e.target.value as typeof values.pickupLocation;
                setValues((v) => ({
                  ...v,
                  pickupLocation: location,
                  // Keep return in step until the customer picks something else.
                  returnLocation:
                    v.returnLocation === v.pickupLocation ? location : v.returnLocation,
                }));
              }}
            >
              {siteConfig.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor={`${id}-returnLocation`}>Return to</Label>
            <Select
              {...field("returnLocation")}
              value={values.returnLocation}
              onChange={(e) =>
                set("returnLocation", e.target.value as typeof values.returnLocation)
              }
            >
              {siteConfig.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor={`${id}-pickupDate`}>Pickup date</Label>
            <Input
              {...field("pickupDate")}
              type="date"
              min={today}
              value={values.pickupDate}
              onChange={(e) => {
                const date = e.target.value;
                setValues((v) => ({
                  ...v,
                  pickupDate: date,
                  returnDate:
                    isIsoDate(date) &&
                    isIsoDate(v.returnDate) &&
                    daysBetween(date, v.returnDate) < 1
                      ? addDays(date, 3)
                      : v.returnDate,
                }));
              }}
            />
            <FieldError id={`${id}-pickupDate-error`} messages={errors.pickupDate} />
          </div>
          <div>
            <Label htmlFor={`${id}-returnDate`}>Return date</Label>
            <Input
              {...field("returnDate")}
              type="date"
              min={isIsoDate(values.pickupDate) ? addDays(values.pickupDate, 1) : today}
              value={values.returnDate}
              onChange={(e) => set("returnDate", e.target.value)}
            />
            <FieldError id={`${id}-returnDate-error`} messages={errors.returnDate} />
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-lg font-extrabold">Extras</legend>
        <ul className="space-y-3">
          {extraOptions.map((extra) => (
            <li key={extra.id}>
              <label className="flex cursor-pointer gap-3">
                <input
                  type="checkbox"
                  name="extras"
                  value={extra.id}
                  checked={values.extras.includes(extra.id)}
                  onChange={(e) =>
                    set(
                      "extras",
                      e.target.checked
                        ? [...values.extras, extra.id]
                        : values.extras.filter((x) => x !== extra.id),
                    )
                  }
                  className="mt-0.5 size-5 shrink-0 accent-highway"
                />
                <span>
                  <span className="font-bold">{extra.label}</span>{" "}
                  <span className="text-asphalt-muted">
                    {formatMoney(extra.perDay * 100)} a day
                  </span>
                  <span className="block text-sm text-asphalt-muted">{extra.description}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <FieldError id={`${id}-extras-error`} messages={errors.extras} />
      </fieldset>

      <QuoteSummary quote={quote} />

      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-extrabold">Main driver</legend>
        <div>
          <Label htmlFor={`${id}-name`}>Full name</Label>
          <Input
            {...field("name")}
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
          />
          <FieldError id={`${id}-name-error`} messages={errors.name} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor={`${id}-email`}>Email</Label>
            <Input
              {...field("email")}
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
            />
            <FieldError id={`${id}-email-error`} messages={errors.email} />
          </div>
          <div>
            <Label htmlFor={`${id}-phone`}>Phone</Label>
            <Input
              {...field("phone")}
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
            <FieldError id={`${id}-phone-error`} messages={errors.phone} />
          </div>
        </div>
        <div>
          <Label htmlFor={`${id}-notes`}>Anything we should know? (optional)</Label>
          <Textarea
            {...field("notes")}
            value={values.notes}
            onChange={(e) => set("notes", e.target.value)}
            aria-describedby={errors.notes ? `${id}-notes-error` : `${id}-notes-hint`}
          />
          {errors.notes ? (
            <FieldError id={`${id}-notes-error`} messages={errors.notes} />
          ) : (
            <Hint id={`${id}-notes-hint`}>A flight number, a late pickup, a child&apos;s age.</Hint>
          )}
        </div>
        <div>
          <label className="flex cursor-pointer gap-3">
            <input
              type="checkbox"
              {...field("driverAge")}
              checked={values.driverAge}
              onChange={(e) => set("driverAge", e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-highway"
            />
            <span>
              The main driver is at least {siteConfig.rental.minDriverAge} and has a full driving
              licence.
            </span>
          </label>
          <FieldError id={`${id}-driverAge-error`} messages={errors.driverAge} />
        </div>
      </fieldset>

      {/* Spam trap: hidden from people and screen readers, irresistible to bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Sending request…" : "Send booking request"}
      </Button>
      <p className="text-center text-sm text-asphalt-muted">
        This is a request, not a payment. We confirm by email.
      </p>
    </form>
  );
}
