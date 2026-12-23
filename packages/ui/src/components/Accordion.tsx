import type { ComponentProps } from "react";
import { cn } from "cn";
import { Minus, Plus } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";

export function Accordion(props: ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
}

export function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-t border-border last:border-b", className)}
      {...props}
    />
  );
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/trigger flex flex-1 cursor-pointer items-center justify-between gap-4.5 py-4.5 text-left md:py-5.5",
          "text-lg/normal font-semibold tracking-normal md:text-xl/normal",
          "transition-colors not-disabled:hover:text-primary aria-expanded:text-primary",
          "focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
          "disabled:cursor-not-allowed disabled:opacity-70",
          className,
        )}
        {...props}
      >
        {children}
        <Plus aria-hidden="true" className="size-4.5 shrink-0 text-primary group-aria-expanded/trigger:hidden" />
        <Minus aria-hidden="true" className="hidden size-4.5 shrink-0 text-primary group-aria-expanded/trigger:block" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="data-[state=closed]:hidden" {...props}>
      <div className={cn("pb-6 text-lg text-muted-foreground", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
