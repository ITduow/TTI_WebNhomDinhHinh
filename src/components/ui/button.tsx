import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004C97] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-[#004C97] text-white shadow-xs hover:bg-[#003A75]",
        cta: "bg-[#004C97] text-white shadow-xs hover:bg-[#0A6ED1]",
        accent: "bg-[#002F6C] text-white shadow-xs hover:bg-[#004C97]",
        outline:
          "border border-[#CBD7E6] bg-white text-[#1E293B] hover:border-[#004C97] hover:bg-[#F4F7FB] hover:text-[#004C97]",
        secondary: "bg-[#E6F0FA] text-[#004C97] hover:bg-[#D5E6F7]",
        ghost: "text-[#3F4756] hover:bg-[#F4F7FB] hover:text-[#004C97]",
        danger: "bg-red-600 text-white shadow-xs hover:bg-red-700",
      },
      size: {
        sm: "h-8.5 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
