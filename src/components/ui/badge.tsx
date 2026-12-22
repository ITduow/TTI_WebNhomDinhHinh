import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "blue" | "orange" | "outline" | "green" | "steel";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-[#F4F7FB] text-[#3F4756] border-[#D8E1EC]",
    blue: "bg-[#E6F0FA] text-[#004C97] border-[#BDD6F2]",
    orange: "bg-[#E6F0FA] text-[#002F6C] border-[#BDD6F2]",
    steel: "bg-[#3F4756] text-white border-[#3F4756]",
    outline: "bg-white text-[#3F4756] border-[#CBD7E6]",
    green: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold leading-tight tracking-tight",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
