# @kapesko/ui

Import `Button`, `buttonVariants`, `Logo` and `LogoSymbol` from `@kapesko/ui`.
Use `<Button asChild>` with a single link to keep its native navigation behavior.

Import `Badge` and `badgeVariants` from `@kapesko/ui`. Use `<Badge variant="secondary">`
for an orange label or `<Badge asChild>` to style a link.

Import `Accordion`, `AccordionItem`, `AccordionTrigger` and `AccordionContent`
from `@kapesko/ui`. Use `type="multiple"` to let users expand several items
at once. Give each item a unique `value`.

Compose `Card` with `CardHeader`, `CardContent` and `CardFooter` from
`@kapesko/ui`. Inside the header, place `CardAction` alongside `CardTitle`
and `CardDescription` to align an action on the right.

Import `Link` and `linkVariants` from `@kapesko/ui`. Use `Link` for underlined
text links and `variant="navigation"` for links that inherit the surrounding
text color until hover.

Import `Separator` from `@kapesko/ui`. It draws a horizontal decorative line by
default. Set `orientation="vertical"` for a vertical line and `decorative={false}`
when the separator marks a meaningful break in the content.

Edit `src/theme.css` directly. Define the default palette in `:root`, dark
overrides in `.dark` and Tailwind utilities through `@theme inline`.

The standalone favicon has its own colors in `packages/ui/src/components/Logo.tsx`.
`pnpm exec jam build` regenerates the favicon and logo symbol before building
the website. To update both SVG files during development, run
`pnpm exec jam logo/generate` from the repository root.

## Web

Import the theme after Tailwind CSS v4 in the global stylesheet. Add the
`dark` class to the root element to switch palettes.

```css
@import "tailwindcss";
@import "@kapesko/ui/theme.css";
```

The theme loads Outfit locally through Fontsource. Use `text-display`,
`text-heading` and `text-subheading` for responsive font sizes. Choose the
weight separately with `font-body` (400), `font-semibold` (600),
`font-heading` (800) or `font-logo` (900).
Use `leading-heading` and `tracking-heading` for the shared heading line
height and letter spacing. Use `leading-body` for paragraph line height.

Use `bg-primary text-primary-foreground` for primary buttons and
`fill-secondary` for SVG accents.
