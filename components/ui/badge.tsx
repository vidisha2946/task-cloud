import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:scale-105",
  {
    variants: {
      variant: {
        default:
          "border-primary/20 bg-gradient-to-r from-primary/15 to-pastel-purple/20 text-primary hover:from-primary/25 hover:to-pastel-purple/30 shadow-sm",
        secondary:
          "border-secondary/30 bg-gradient-to-r from-secondary to-pastel-pink/50 text-secondary-foreground hover:from-secondary/80 shadow-sm",
        destructive:
          "border-destructive/20 bg-gradient-to-r from-destructive/15 to-pastel-coral/20 text-destructive hover:from-destructive/25 shadow-sm",
        outline: "text-foreground border-2 border-primary/30 hover:border-primary/50 hover:bg-primary/5",
        success:
          "border-green-200 bg-gradient-to-r from-pastel-green to-pastel-mint/50 text-green-700 dark:text-green-300 hover:from-pastel-green/80 shadow-sm",
        warning:
          "border-yellow-200 bg-gradient-to-r from-pastel-yellow to-pastel-orange/30 text-yellow-700 dark:text-yellow-300 hover:from-pastel-yellow/80 shadow-sm",
        info:
          "border-blue-200 bg-gradient-to-r from-pastel-blue to-pastel-lavender/50 text-blue-700 dark:text-blue-300 hover:from-pastel-blue/80 shadow-sm",
        cute:
          "border-transparent bg-gradient-to-r from-pastel-pink via-pastel-purple to-pastel-blue text-white shadow-cute hover:shadow-cute-lg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
