import { useId } from "react";
import type { BodyType } from "@/lib/fleet/types";
import { cn } from "@/lib/cn";

/**
 * Side-profile drawings, one per body type, painted in the car's colour.
 * They stand in for photography until the client supplies photos of their
 * own fleet; swap this component for next/image when they do.
 */

interface Shape {
  body: string;
  windows: string[];
  wheels: [number, number];
  wheelY: number;
  wheelR: number;
  door: string;
  headlight: [number, number];
  taillight: [number, number];
}

const shapes: Record<BodyType, Shape> = {
  hatchback: {
    body: "M60 128 56 108 62 86Q72 62 96 56L208 52Q232 54 260 82L328 90Q348 94 350 108V122Q350 128 342 128H316A28 28 0 0 0 260 128H138A28 28 0 0 0 82 128Z",
    windows: ["M74 84Q82 66 100 62L148 60V84Z", "M156 60H206Q226 62 248 82L156 84Z"],
    wheels: [110, 288],
    wheelY: 128,
    wheelR: 24,
    door: "M152 60V122",
    headlight: [336, 98],
    taillight: [58, 92],
  },
  sedan: {
    body: "M24 126 20 106Q22 94 40 90L114 84Q142 58 174 52H238Q262 54 288 80L352 88Q376 92 380 106V120Q380 126 372 126H336A30 30 0 0 0 276 126H130A30 30 0 0 0 70 126H30Z",
    windows: ["M126 84Q150 62 176 58H204V84Z", "M212 58H236Q256 60 274 82L212 84Z"],
    wheels: [100, 306],
    wheelY: 126,
    wheelR: 25,
    door: "M208 58V120",
    headlight: [366, 98],
    taillight: [24, 98],
  },
  wagon: {
    body: "M22 126 20 104 28 64Q32 54 46 54L238 52Q262 54 288 80L352 88Q376 92 380 106V120Q380 126 372 126H336A30 30 0 0 0 276 126H130A30 30 0 0 0 70 126H28Z",
    windows: ["M38 62H118V84H32Z", "M126 60H200V84H126Z", "M208 60H236Q256 62 274 82L208 84Z"],
    wheels: [100, 306],
    wheelY: 126,
    wheelR: 25,
    door: "M204 60V120",
    headlight: [366, 98],
    taillight: [24, 94],
  },
  suv: {
    body: "M24 116 22 92 28 44Q31 32 46 32L230 30Q256 32 284 64L352 76Q378 80 380 96V110Q380 116 372 116H344A36 36 0 0 0 272 116H134A36 36 0 0 0 62 116H30Z",
    windows: ["M40 40H120V66H34Z", "M128 38H198V66H128Z", "M206 38H228Q250 40 270 64L206 66Z"],
    wheels: [98, 308],
    wheelY: 122,
    wheelR: 30,
    door: "M202 38V110",
    headlight: [366, 88],
    taillight: [24, 74],
  },
  van: {
    body: "M22 124 20 42Q20 28 34 28H290Q310 28 324 44L360 84Q378 90 380 104V118Q380 124 372 124H340A32 32 0 0 0 276 124H130A32 32 0 0 0 66 124H28Z",
    windows: ["M34 38H112V74H34Z", "M120 38H200V74H120Z", "M208 38H284Q300 38 312 52L330 74H208Z"],
    wheels: [98, 308],
    wheelY: 126,
    wheelR: 27,
    door: "M204 38V118",
    headlight: [368, 96],
    taillight: [22, 90],
  },
};

/** Darkens a #rrggbb colour; used for the body's lower shading. */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.round(((n >> shift) & 255) * (1 - amount));
  return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`;
}

export function CarIllustration({
  bodyType,
  color,
  className,
  title,
}: {
  bodyType: BodyType;
  color: string;
  className?: string;
  /** Accessible name. Omit when the car's name is already next to the drawing. */
  title?: string;
}) {
  const s = shapes[bodyType];
  // Unique per instance: the same car can appear twice on one page.
  const clipId = useId();

  return (
    <svg
      viewBox="0 0 400 168"
      className={cn("h-auto w-full", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <ellipse cx="203" cy="152" rx="176" ry="9" fill="#22282B" opacity="0.14" />
      <clipPath id={clipId}>
        <path d={s.body} />
      </clipPath>
      <path d={s.body} fill={color} />
      <rect
        x="0"
        y={s.wheelY - 16}
        width="400"
        height="40"
        fill={shade(color, 0.18)}
        clipPath={`url(#${clipId})`}
      />
      <path d={s.body} fill="none" stroke="#22282B" strokeOpacity="0.35" strokeWidth="1.5" />
      {s.windows.map((d) => (
        <path key={d} d={d} fill="#2B3A42" opacity="0.88" />
      ))}
      <path d={s.door} stroke="#22282B" strokeOpacity="0.3" strokeWidth="1.5" />
      <rect x={s.headlight[0]} y={s.headlight[1]} width="12" height="6" rx="3" fill="#FFF4C2" />
      <rect x={s.taillight[0]} y={s.taillight[1]} width="6" height="12" rx="2" fill="#C8372D" />
      {s.wheels.map((cx) => (
        <g key={cx}>
          {/* Wheel well, so the arch reads as depth rather than a gap. */}
          <circle cx={cx} cy={s.wheelY} r={s.wheelR + 5} fill="#2B3236" />
          <circle cx={cx} cy={s.wheelY} r={s.wheelR} fill="#22282B" />
          <circle cx={cx} cy={s.wheelY} r={s.wheelR * 0.56} fill="#C9CED1" />
          <circle cx={cx} cy={s.wheelY} r={s.wheelR * 0.18} fill="#4F585D" />
        </g>
      ))}
    </svg>
  );
}
