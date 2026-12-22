# @kapesko/theme

Edit the tokens in `src/colors.ts` and `src/index.ts`. From the repository root,
run `pnpm exec jam theme/generate` and commit the generated CSS with the tokens.
`pnpm exec jam check` verifies that the CSS is current.

## Web

Import the theme after Tailwind CSS v4 in the global stylesheet. Add the
`dark` class to the root element to switch palettes.

```css
@import "tailwindcss";
@import "@kapesko/theme/theme.css";

@custom-variant dark (&:where(.dark, .dark *));
```

Use shadcn utilities such as `bg-primary text-primary-foreground` and
`bg-card text-card-foreground`. Use `text-income`, `text-expense` and
`text-savings` for amounts, with a sign or label to convey meaning.

## React Native and email

```ts
import { colors, darkColors, fontSize, radius, spacing } from "@kapesko/theme";

const palette = isDark ? darkColors : colors;
const cardStyle = {
  backgroundColor: palette.card,
  color: palette.cardForeground,
  padding: spacing.md,
  borderRadius: radius.lg,
  fontSize: fontSize.base,
};
```

Use numeric dimensions directly in React Native and React inline styles.
On the web, spacing and font sizes use rem units based on a 16px root.
The TypeScript key `xxl` maps to the Tailwind suffix `2xl`.
