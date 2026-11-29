---
paths:
  - "**/*.tsx"
  - "**/styled.ts"
---

<!-- Shared rule (stacks: react). Maintained outside this repository; local edits are overwritten. -->

# Material UI

Adds to the `react` rule. The code base is on MUI with emotion; the legacy `@mui/styles` (`makeStyles`, `withStyles`) is not used.

## Styling

- `styled()` components live in the component's own `styled.ts` next to `index.tsx`, never in the component file. Import `styled` from `@mui/material/styles`.
- `sx` is for a few local values (spacing, width, alignment) on one element. More than a handful of properties, or the same `sx` twice, goes into `styled.ts`. No inline `style={{}}`.
- Values come from the theme: `theme.spacing(n)` for sizes and gaps, `theme.palette.*` for colors, `theme.mixins.toolbar` for the app bar height, `theme.breakpoints` for media queries. No hex or named colors (`"#ccc"`, `"green"`) and no `px` literals in components; icon SVGs and brand assets are the exception.
- A styled component with own props filters them with `shouldForwardProp`, so they do not reach the DOM.
- The variable from `useTheme()` is called `theme`.

```ts
// Bad: component file, hard-coded color and size
<Box style={{ marginTop: "64px", color: "#f77423" }} />

// Good: styled.ts
export const StyledRoot = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(8),
  color: theme.palette.warning.main,
}));
```

## Theme

- The theme comes from the shared `Providers` of `@seed-archive/ui`. An app passes its options to it; it does not build a second `ThemeProvider`.
- Every app is light only until the shared light and dark switch exists; an app does not add MUI color schemes of its own.

## Layout and props

- Grid is the v2 API only: `<Grid container>` and `<Grid size={{ xs: 12, md: 6 }}>`. No `item`, no `xs=` props, no `Grid2` / `Unstable_Grid` imports.
- Inner parts are configured through `slots` / `slotProps` (`slotProps={{ input: { … } }}`), not the deprecated `InputProps`, `inputProps`, `InputLabelProps`, `PaperProps`, `componentsProps`, `TransitionProps`.
- Icons are named imports from `@mui/icons-material`: `import { Delete } from "@mui/icons-material";`.

## Inputs

- A form input takes its state from the form (`useFormContext` + `Controller`, or `useController`), never its own `useState` for the value.
- Label, placeholder and error text are i18n ids, the error message id from the schema formatted with the label.
- Inputs set `error={Boolean(error)}`; layout defaults (`variant`, `fullWidth`, margins) come from the theme, not from each form.

## Dialogs, progress, notifications

- A dialog or card used by more than one site goes into `@seed-archive/ui`, not into a site; its texts are i18n ids.
- Notifications are a MUI `Snackbar` with an i18n id, one per event.
