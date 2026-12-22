import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-lg border border-[#CBD7E6] bg-white px-3 py-2 text-sm text-[#1E293B] transition-colors placeholder:text-slate-400 hover:border-[#94B3D6] focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15 disabled:cursor-not-allowed disabled:bg-slate-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
