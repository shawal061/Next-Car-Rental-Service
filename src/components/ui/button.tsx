import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "sign";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-highway text-white hover:bg-highway-dark",
  secondary: "bg-white text-asphalt ring-1 ring-inset ring-concrete-line hover:ring-asphalt",
  // The single yellow action on a green sign.
  sign: "bg-lane text-asphalt hover:bg-lane-dark",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-base",
  lg: "h-13 px-7 text-lg",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-bold whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}

type StyleProps = { variant?: Variant; size?: Size };

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonStyles({ variant, size, className })} {...props} />;
}
