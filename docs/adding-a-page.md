# Adding a page

Routes are files in `apps/native/src/app/` (Expo Router). Typed routes are on, so links to a misspelled route fail typecheck.

## 1. Create the route

```tsx
// apps/native/src/app/stats.tsx
import { Grid, Page, Section, Stack, Text } from '@repo/ui';

export default function StatsScreen() {
  return (
    <Page title="Stats" subtitle="Optional subtitle">
      <Grid columns={{ base: 1, md: 2 }} gap={4}>
        <Section title="Left">
          <Text>Content</Text>
        </Section>
        <Section title="Right">
          <Stack gap={2}>
            <Text>More content</Text>
          </Stack>
        </Section>
      </Grid>
    </Page>
  );
}
```

## 2. (Optional) add it to the navigation

Add an entry to `destinations` in `apps/native/src/components/AppShell.tsx` and widen the `href` union type. It then shows up in both the bottom tab bar (narrow screens) and the sidebar (≥ 640 px). Pages not in `destinations` are still reachable with `router.navigate('/stats')` or `<Link href="/stats" />`.

## Layout building blocks (`@repo/ui`)

| Component | Use it for |
| --- | --- |
| `Page` | Every screen's root: safe area, scroll, background, centered max-width column, responsive padding. `scroll={false}` for fixed layouts, `maxWidth={false}` for full-bleed. |
| `Section` | A titled group. `variant="card"` (default) wraps in a card; `"list"` adds dividers between `ListItem`s; `"plain"` renders children as-is. |
| `Stack` / `Row` | Vertical / horizontal flex with token gaps. `direction={{ base: 'column', md: 'row' }}` flips on wider screens. |
| `Grid` | Equal columns that reflow: `columns={{ base: 1, md: 2, lg: 3 }}`. |
| `Card`, `Text`, `Button`, `ListItem`, `SegmentedControl`, `Divider` | Themed primitives. |

These nest freely: a `Page` holding a `Grid` of `Section`s holding `Row`s is the normal case.

Responsive values use the shape `{ base, md?, lg?, xl? }` and cascade upward. Breakpoints (min-width): `md` 640, `lg` 1024, `xl` 1280. In your own components use `useBreakpoint()` (`up('md')`) or `useResponsive(value)`.

Use `useTheme()` for colors and tokens. Never hard-code colors; add a semantic key to `Palette` in `packages/ui/src/theme/tokens.ts` with both light and dark values.
