---
paths:
  - "**/*.tsx"
  - "**/use-*.ts"
  - "**/hooks/**/*.ts"
---

<!-- Shared rule (stacks: react). Maintained outside this repository; local edits are overwritten. -->

# React

## Components

- One component per folder in `index.tsx`; its sub-components, dialogs and styles are next to it. Named exports only, no `export default`.
- A component is `FC<I<Name>Props>` with the props interface exported next to it and destructured on the first line.
- Import from `react` by name (`import { FC, useState } from "react"`); `import type` for types only.
- A data type comes from the one module that reads that data, never redeclared in a component.
- Use the shared packages' building blocks (`@seed-archive/ui`, the map and globe viewers) before writing a local component.
- Texts are i18n message ids (`<FormattedMessage id="…" />`, `formatMessage`), never literal strings; validation messages are ids too.

## Server data: TanStack Query

- The app creates one `QueryClient` at module level and provides it at the top of the tree. Packages never create their own; `@tanstack/react-query` is a peer dependency.
- Data a page can read at build or request time is read on the server; a client query is for what only the visitor's browser can ask (their likes, their account).
- Reads are queries (`useQuery`), writes are mutations (`useMutation`). No `fetch` / `axios` in components and no "fetch in `useEffect` + `useState`" for server data.
- Query keys are arrays that start with the resource and contain every input of the request: `["finds", search]`, `["finds", id]`. A request whose inputs are not in the key serves stale data.
- After a mutation, refresh what it changed: `invalidateQueries` with the resource prefix, or `setQueryData` when the response is the new value. Do not refetch everything.
- Data copied from a list into the item cache is marked stale (`setQueryData(key, row, { updatedAt: 0 })`), so the full item is still fetched.
- Server data never goes into component state. A `QueryClient` is created once at module level, never inside a component.
- Errors: an error of a form submit is mapped onto the form fields; other errors show a snackbar, one per error.
- `enabled` for dependent queries instead of conditional hooks; `placeholderData: keepPreviousData` for paginated lists.

```tsx
// Bad: server data in component state, no cache, no cancellation
const [rows, setRows] = useState<Find[]>([]);
useEffect(() => {
  void supabase.from("finds").select().then(({ data }) => setRows(data ?? []));
}, []);

// Good
const { data, isLoading } = useQuery({
  queryKey: ["finds", search],
  queryFn: ({ signal }) => fetchFinds(search, signal),
});
```

## Forms

- Every form holds its values in react-hook-form, used directly (`useForm`, `FormProvider`, `Controller`), with a zod schema where it validates. The schema validates; `onSubmit` receives the values the inputs hold, not the schema's transformed output, and the server gets them as they are.
- `initialValues` contain exactly the fields the form edits; an entity from a list carries relations and timestamps the API must not receive.
- A value set by code that represents a user action uses `setValue(name, value, { shouldDirty: true, shouldValidate: true })`, otherwise the dialog's submit stays disabled. Lists of fields use `useFieldArray` with `field.id` as the key.
- Read other fields with `useWatch({ name })` for exactly the fields needed, not the whole form — except components that react to any change by design (auto-save).
- A control does not reset a form it does not own (no `form.reset` in an input's cleanup).

## Providers and packages

- The provider tree is in one file per app (the shared `Providers` of `@seed-archive/ui` with the app's own options); other code imports the hooks (`useAuth`, `useIntl`).
- A package that owns a context is a peer of its users; the app declares it in its own dependencies.

## Performance

- Context values are memoized (`useMemo`); handlers passed to memoized children are stable (`useCallback`) only where it matters.
- No index keys for lists that can be reordered or filtered.
- Effects have complete dependency lists; an effect that only derives state from props is a computed value instead.
