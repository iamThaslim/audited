import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover shadow-sm shadow-primary/20",
  outline:
    "border border-border bg-surface text-foreground hover:border-primary/40 hover:bg-primary-10",
  ghost:
    "text-muted-foreground hover:text-foreground hover:bg-primary-10",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-8 px-3 py-1.5 gap-1.5 text-xs leading-4 font-medium rounded-md",
  md: "h-9 px-4 py-2 gap-1.5 text-sm leading-5 font-medium rounded-md",
  lg: "h-11 px-6 py-2.5 gap-2 text-sm leading-5 font-semibold rounded-md",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  href,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
