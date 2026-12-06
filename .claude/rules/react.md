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

## Server and client components

In the App Router `"use client"` makes that file **and everything it imports** browser JavaScript: the page's
markup, its libraries, and every JSON file it imports, whole. It is the quickest way to silence "useState only works
in Client Components", so it is easy to put in the wrong place. The page still works; only the visitor's download
grows.

- A page (`page.tsx`, `layout.tsx`) never starts with `"use client"`. It is a server component: it reads data and
  formats text on the server and renders the static part itself.
- `"use client"` goes on the smallest component that needs the browser: state, effects, event handlers, browser
  APIs, a context hook. Ask of each part of a page "does this part need the browser?"; usually one button, field or
  tool does.
- Text alone is not a reason: a server component formats messages with the app's server intl (react-intl's
  `createIntl`), not with `useIntl` or `<FormattedMessage>`.
- A client component never imports a data file (`*.json`, Markdown, a generated table) to read a part of it. The
  page reads the file on the server and passes the client component only the values it uses, as props. Props are
  sent to the browser too, so pass the rows and fields shown, not the whole file.
- A client component may import a whole data file only when the browser computes with all of it (a map palette, a
  WebAssembly generator's tables). Say so in a comment at the import.
- Check with `next build`: a change that moves code across the boundary names the First Load JS of the affected
  routes before and after.

```tsx
// Bad: the whole page, the Markdown library and the guide text become browser JavaScript
// app/[lang]/guide/page.tsx
"use client";
import { useState } from "react";
import Markdown from "react-markdown";
import guide from "@/content/guide.json";

export default function GuidePage() {
  const [copied, setCopied] = useState(false);
  return (
    <article>
      <Markdown>{guide.text}</Markdown>
      <button onClick={() => navigator.clipboard.writeText(location.href).then(() => setCopied(true))}>
        <FormattedMessage id={copied ? "guide.copied" : "guide.copyLink"} />
      </button>
    </article>
  );
}

// Good: the page stays on the server; only the button is client code
// app/[lang]/guide/page.tsx
import Markdown from "react-markdown";
import guide from "@/content/guide.json";
import { CopyLinkButton } from "@/components/CopyLinkButton";

export default function GuidePage() {
  return (
    <article>
      <Markdown>{guide.text}</Markdown>
      <CopyLinkButton />
    </article>
  );
}

// components/CopyLinkButton/index.tsx
"use client";
export const CopyLinkButton: FC = () => {
  const [copied, setCopied] = useState(false);
  …
};
```

```tsx
// Bad: a footer on every page carries a 60 KB file to show one string
"use client";
import generator from "@/lib/game/generator.json";
export const Footer: FC = () => <FormattedMessage id="footer.version" values={{ version: generator.gameVersion }} />;

// Good: the server reads the field; the browser gets one string
// app/[lang]/layout.tsx (server)
import generator from "@/lib/game/generator.json";
<Footer gameVersion={generator.gameVersion} />
```

## Server data: TanStack Query

- **Server state lives only in TanStack Query** (the owner, 2026-12-06, a hard rule in every site and package):
  every site has `@tanstack/react-query`, exact, the same version everywhere, and in the browser every read of data
  from a server (the site's own endpoints, Supabase, any API) is a `useQuery`, every write a `useMutation`. Never a
  `fetch` or a Supabase call in an effect, an event handler that stores its answer, `useState`, a context or a store
  of its own for server data. A package that needs server data takes its query from the app or uses the app's
  `QueryClient`; it never fetches on its own. The same holds for an answer the browser waits for from a worker or a
  WebAssembly generator (a world, a map's places, a ladder): a `useQuery` keyed by every input (seed, world,
  layer), never `useEffect` + `useState` with a `live` flag. A tile the viewer draws inside its own canvas stays
  the viewer's.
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
