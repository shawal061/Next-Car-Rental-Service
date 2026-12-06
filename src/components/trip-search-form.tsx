"use client";

import Form from "next/form";
import { useId, useState } from "react";
import { siteConfig } from "@/config/site";
import { addDays, daysBetween, isIsoDate } from "@/lib/dates";
import { cn } from "@/lib/cn";
import type { Trip } from "@/lib/trip";
import { Button } from "./ui/button";
import { Input, Label, Select } from "./ui/field";

const DEFAULT_LENGTH = 3;

/**
 * Where-and-when search. A plain GET form to /cars, so it works before
 * JavaScript loads; with JavaScript, next/form navigates without a reload and
 * the return date keeps itself after the pickup date.
 */
export function TripSearchForm({
  trip,
  today,
  variant,
  preserve = [],
}: {
  trip: Trip;
  today: string;
  variant: "sign" | "bar";
  /** Other query parameters to carry along, such as active filters. */
  preserve?: [string, string][];
}) {
  const id = useId();
  const [from, setFrom] = useState(trip.from ?? addDays(today, 1));
  const [to, setTo] = useState(trip.to ?? addDays(today, 1 + DEFAULT_LENGTH));
  const { maxDays } = siteConfig.rental;

  function changeFrom(value: string) {
    setFrom(value);
    if (isIsoDate(value) && (!isIsoDate(to) || daysBetween(value, to) < 1)) {
      setTo(addDays(value, DEFAULT_LENGTH));
    }
  }

  const sign = variant === "sign";
  const labelClass = sign ? "text-white" : undefined;

  return (
    <Form
      action="/cars"
      className={cn(
        "grid gap-4",
        sign ? "sm:grid-cols-2" : "sm:grid-cols-[1.3fr_1fr_1fr_auto] sm:items-end",
      )}
    >
      {preserve.map(([key, value], i) => (
        <input key={`${key}-${i}`} type="hidden" name={key} value={value} />
      ))}

      <div className={cn(sign && "sm:col-span-2")}>
        <Label htmlFor={`${id}-location`} className={labelClass}>
          Pick up at
        </Label>
        <Select id={`${id}-location`} name="location" defaultValue={trip.location ?? "airport"}>
          {siteConfig.locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor={`${id}-from`} className={labelClass}>
          Pickup date
        </Label>
        <Input
          id={`${id}-from`}
          type="date"
          name="from"
          required
          min={today}
          value={from}
          onChange={(e) => changeFrom(e.target.value)}
        />
      </div>

      <div>
        <Label htmlFor={`${id}-to`} className={labelClass}>
          Return date
        </Label>
        <Input
          id={`${id}-to`}
          type="date"
          name="to"
          required
          min={isIsoDate(from) ? addDays(from, 1) : today}
          max={isIsoDate(from) ? addDays(from, maxDays) : undefined}
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </div>

      <Button
        type="submit"
        variant={sign ? "sign" : "primary"}
        size={sign ? "lg" : "md"}
        className={cn(sign ? "mt-2 sm:col-span-2" : "h-12")}
      >
        {sign ? "See cars and prices" : "Update prices"}
      </Button>
    </Form>
  );
}
