import { Briefcase, Cog, Fuel, Users, Zap } from "lucide-react";
import { fuelLabels, transmissionLabels, type Vehicle } from "@/lib/fleet/types";
import { cn } from "@/lib/cn";
import { pluralize } from "@/lib/format";

/** The four facts people compare cars on, as a compact row. */
export function VehicleSpecs({ vehicle, className }: { vehicle: Vehicle; className?: string }) {
  const FuelIcon = vehicle.fuel === "electric" ? Zap : Fuel;
  const items = [
    { icon: Users, label: pluralize(vehicle.seats, "seat") },
    { icon: Briefcase, label: pluralize(vehicle.bags, "bag") },
    { icon: Cog, label: transmissionLabels[vehicle.transmission] },
    { icon: FuelIcon, label: fuelLabels[vehicle.fuel] },
  ];

  return (
    <ul className={cn("grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-asphalt-muted", className)}>
      {items.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-2">
          <Icon aria-hidden className="size-4 shrink-0" />
          {label}
        </li>
      ))}
    </ul>
  );
}
