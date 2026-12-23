import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

export const linkVariants = cva("transition-colors", {
  variants: {
    variant: {
      default: "text-primary underline",
      navigation: "hover:text-primary hover:underline hover:underline-offset-4",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

type LinkProps = ComponentProps<"a"> & VariantProps<typeof linkVariants>;

export function Link({ className, variant = "default", ...props }: LinkProps) {
  return (
    <a
      data-slot="link"
      data-variant={variant}
      className={cn(linkVariants({ variant, className }))}
      {...props}
    />
  );
}
