import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import type { CatalogFilters } from "@/lib/fleet/catalog-params";
import { formatMoney } from "@/lib/format";
import {
  categories,
  categoryLabels,
  fuelLabels,
  fuelTypes,
  transmissionLabels,
  transmissions,
} from "@/lib/fleet/types";
import { AutoSubmit } from "./auto-submit";

const PRICE_STEPS = [40, 60, 80, 120];

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-concrete-line pt-5">
      <legend className="float-left mb-3 w-full font-extrabold">{legend}</legend>
      <div className="clear-left space-y-1">{children}</div>
    </fieldset>
  );
}

function Check({
  name,
  value,
  label,
  checked,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
}) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={checked}
        className="size-5 accent-highway"
      />
      {label}
    </label>
  );
}

/**
 * The filter panel: a GET form, so filtering works without JavaScript.
 * With JavaScript it applies each change straight away.
 */
export function FiltersForm({
  filters,
  hidden,
  clearHref,
  idPrefix,
}: {
  /** Keeps ids unique when the form is rendered twice (mobile and desktop). */
  idPrefix: string;
  filters: CatalogFilters;
  /** Query parameters that are not filters but must survive filtering (the trip, the sort). */
  hidden: [string, string][];
  clearHref: string;
}) {
  const formId = `${idPrefix}-filters`;

  return (
    <Form action="/cars" id={formId} className="space-y-5">
      <AutoSubmit formId={formId} />
      {hidden.map(([key, value], i) => (
        <input key={`${key}-${i}`} type="hidden" name={key} value={value} />
      ))}

      <div>
        <label htmlFor={`${idPrefix}-q`} className="mb-1.5 block font-extrabold">
          Search
        </label>
        <input
          id={`${idPrefix}-q`}
          type="search"
          name="q"
          defaultValue={filters.q}
          placeholder="Make or model"
          className="block h-12 w-full rounded-lg border border-concrete-line px-3 hover:border-asphalt-muted"
        />
      </div>

      <Group legend="Type of car">
        {categories.map((c) => (
          <Check
            key={c}
            name="category"
            value={c}
            label={categoryLabels[c]}
            checked={filters.categories.includes(c)}
          />
        ))}
      </Group>

      <Group legend="Fuel">
        {fuelTypes.map((f) => (
          <Check
            key={f}
            name="fuel"
            value={f}
            label={fuelLabels[f]}
            checked={filters.fuels.includes(f)}
          />
        ))}
      </Group>

      <Group legend="Gearbox">
        <label className="flex min-h-10 items-center gap-3">
          <input
            type="radio"
            name="transmission"
            value=""
            defaultChecked={!filters.transmission}
            className="size-5 accent-highway"
          />
          Any
        </label>
        {transmissions.map((t) => (
          <label key={t} className="flex min-h-10 items-center gap-3">
            <input
              type="radio"
              name="transmission"
              value={t}
              defaultChecked={filters.transmission === t}
              className="size-5 accent-highway"
            />
            {transmissionLabels[t]}
          </label>
        ))}
      </Group>

      <div className="space-y-5 border-t border-concrete-line pt-5">
        <div>
          <label htmlFor={`${idPrefix}-seats`} className="mb-1.5 block font-extrabold">
            Seats
          </label>
          <Select id={`${idPrefix}-seats`} name="seats" defaultValue={filters.minSeats ?? ""}>
            <option value="">Any number</option>
            <option value="5">5 or more</option>
            <option value="7">7 or more</option>
            <option value="9">9</option>
          </Select>
        </div>
        <div>
          <label htmlFor={`${idPrefix}-price`} className="mb-1.5 block font-extrabold">
            Price a day
          </label>
          <Select id={`${idPrefix}-price`} name="maxPrice" defaultValue={filters.maxPrice ?? ""}>
            <option value="">Any price</option>
            {PRICE_STEPS.map((price) => (
              <option key={price} value={price}>
                Up to {formatMoney(price * 100)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-4 border-t border-concrete-line pt-5">
        <Button type="submit" className="js-hidden">
          Apply filters
        </Button>
        <Link
          href={clearHref}
          className="rounded-sm font-bold text-highway underline-offset-4 hover:underline"
        >
          Clear filters
        </Link>
      </div>
    </Form>
  );
}
