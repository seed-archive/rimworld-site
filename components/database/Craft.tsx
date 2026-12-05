import { Children, type ReactNode } from "react";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { IntlShape } from "react-intl";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import Link from "@/components/LocaleLink";
import {
  recipeHref,
  type RecipeData,
  type RecipeRow,
  wantOf,
} from "@/lib/rimworld/recipe-book";
import { BASE_PATH } from "@/lib/site";

import { StyledGroupTable } from "./styled";

// The parts of a database page shared by every group: how to get a thing, the
// sections by DLC, and the table of what quality does. The recipes themselves
// live in Tools → Recipes (the portal's docs/crafting.md); a row links there.
//
// No hooks and no context: each part takes the page's data and the formatter,
// so a server page renders them on the server (the rows reach the browser once,
// as HTML), and a client page (one with filters) renders them in the browser
// with `useIntl()`.

// The page's data and its formatter: `serverIntl(lang)` on the server,
// `useIntl()` in the browser.
export type CraftScope = { data: RecipeData; intl: IntlShape };

// A message with rich-text tags as children: react-intl returns its chunks as
// an array, which React keys here.
export const rich = (node: ReactNode) => Children.toArray(node);

// The column after a table's own: how to get the thing.
const OBTAIN_HEADS = ["obtain"];

// The packs in the order they came out.
const PACK_ORDER = [
  "Core",
  "Royalty",
  "Ideology",
  "Biotech",
  "Anomaly",
  "Odyssey",
];

// The kinds of source, in the order a cell lists them (`sources.json`).
const SOURCE_KINDS = [
  "trade",
  "pawn",
  "code",
  "loot",
  "boss",
  "hack",
  "kill",
  "butcher",
  "harvest",
  "milk",
  "wool",
  "egg",
  "mine",
  "deep",
  "spawn",
];
// The kinds whose names are places and sets the site names itself; the rest
// are the game's names of traders, factions and things.
const NAMED_BY_SITE = ["code", "loot"];

// Where the things of a row come from (they share their places): a line a
// kind of source; that nothing makes them only when no source is known
// (the owner, 2026-11-30: a raw material needs no "not crafted").
function Sources({ scope, ids }: { scope: CraftScope; ids: string[] }) {
  const { data, intl } = scope;
  const of = ids.flatMap((id) => data.sources[id] ?? []);
  if (!of.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        {intl.formatMessage({ id: "pages.database.craft.notMade" })}
      </Typography>
    );
  }
  return (
    <>
      {SOURCE_KINDS.filter((k) => of.some(([kind]) => kind === k)).map(
        (kind) => {
          // A deep deposit names no source.
          const names = of
            .filter(([k, name]) => k === kind && name)
            .map(
              ([, name]) =>
                (NAMED_BY_SITE.includes(kind)
                  ? undefined
                  : data.sourceLabels[`${kind}:${name}`]) ??
                // A place, a set, or a town's trader, which the game leaves
                // unnamed: the site's own name for it.
                intl.formatMessage({
                  id: `pages.database.sources.${kind === "trade" ? "town" : "place"}.${name}`,
                }),
            );
          return (
            <Typography key={kind} variant="body2" component="div">
              {rich(
                intl.formatMessage(
                  { id: `pages.database.sources.kind.${kind}` },
                  {
                    b: (chunks: ReactNode[]) => <b>{chunks}</b>,
                    list: intl.formatList([...new Set(names)], {
                      type: "conjunction",
                    }),
                  },
                ),
              )}
            </Typography>
          );
        },
      )}
    </>
  );
}

// A thing's name after its icon, framed as an inventory slot, when the page
// has icons; the name alone when it has none. `children` replaces the name.
// `amount` (a count, or a nutrition) stands on the tile's badge (the
// portal's docs/crafting.md); a page without icons has no tile, so there it
// stands before the name.
export function Thing(props: {
  scope: CraftScope;
  id: string;
  amount?: string;
  children?: ReactNode;
}) {
  const { data } = props.scope;
  const label = props.children ?? data.items[props.id]?.label ?? props.id;
  if (!data.icons || !data.sprite) {
    return (
      <span>
        {props.amount ? `${props.amount} × ` : null}
        {label}
      </span>
    );
  }
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", my: 0.5 }}>
      <SlotTile
        tile={data.icons[props.id]}
        sprite={data.sprite}
        basePath={BASE_PATH}
        amount={props.amount}
      />
      <span>{label}</span>
    </Stack>
  );
}

// How to get the things of a row: a link to the recipe in Tools → Recipes at
// its first station when a recipe makes them, else where they come from.
export function ObtainCell(props: {
  scope: CraftScope;
  ids: string[];
  row: RecipeRow | null;
}) {
  const { data, intl } = props.scope;
  const { row } = props;
  if (!row) {
    return (
      <TableCell>
        <Sources scope={props.scope} ids={props.ids} />
      </TableCell>
    );
  }
  return (
    <TableCell>
      <Link href={recipeHref(row, data.items)}>
        {intl.formatMessage(
          { id: "pages.database.craft.recipeAt" },
          { station: data.items[`thing:${row[4][0]}`]?.label ?? row[4][0] },
        )}
      </Link>
    </TableCell>
  );
}

// A table head of the page's own columns, then how to get the thing.
export function Head(props: {
  intl: IntlShape;
  ids: string[];
  prefix: string;
}) {
  const { intl } = props;
  return (
    <TableHead>
      <TableRow>
        {props.ids.map((id) => (
          <TableCell key={id}>
            {intl.formatMessage({ id: `${props.prefix}.${id}` })}
          </TableCell>
        ))}
        {OBTAIN_HEADS.map((id) => (
          <TableCell key={id}>
            {intl.formatMessage({ id: `pages.database.craft.head.${id}` })}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

// Items split into one section a DLC, in the order the DLCs came out.
export function PackSections<T>(props: {
  intl: IntlShape;
  items: T[];
  packOf: (item: T) => string;
  render: (items: T[]) => ReactNode;
}) {
  return (
    <>
      {PACK_ORDER.map((pack) => {
        const mine = props.items.filter((i) => props.packOf(i) === pack);
        return mine.length ? (
          <section key={pack}>
            <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
              {props.intl.formatMessage({
                id: `pages.database.craft.pack.${pack}`,
              })}
            </Typography>
            {props.render(mine)}
          </section>
        ) : null;
      })}
    </>
  );
}

// The quality levels, as the game names them.
const QUALITY_LEVELS = [
  "awful",
  "poor",
  "normal",
  "good",
  "excellent",
  "masterwork",
  "legendary",
];

// What quality does: a row a level, a column a stat, each the game's factor (`quality.json`).
export function QualityTable(props: {
  intl: IntlShape;
  quality: Record<string, { factors: number[]; maxGain: (number | null)[] }>;
  stats: string[];
}) {
  const { intl } = props;
  return (
    <section>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        {intl.formatMessage({ id: "pages.database.quality.title" })}
      </Typography>
      <Typography gutterBottom>
        {intl.formatMessage({ id: "pages.database.quality.text" })}
      </Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>
                {intl.formatMessage({ id: "pages.database.quality.level" })}
              </TableCell>
              {props.stats.map((s) => (
                <TableCell key={s}>
                  {intl.formatMessage({
                    id: `pages.database.quality.stat.${s}`,
                  })}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {QUALITY_LEVELS.map((level, i) => (
              <TableRow key={level}>
                <TableCell>
                  {intl.formatMessage({
                    id: `pages.database.quality.levels.${level}`,
                  })}
                </TableCell>
                {props.stats.map((s) => (
                  <TableCell key={s}>
                    ×
                    {intl.formatNumber(props.quality[s]?.factors[i] ?? 1, {
                      maximumFractionDigits: 2,
                    })}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </section>
  );
}

// A row of a generic group: one recipe, or things no recipe makes.
type Entry = { ids: string[]; row: RecipeRow | null };

// A generic group by DLC: each thing once, with how to get it; things that
// come from the same places share a row. Each thing's id is its def, for
// guides to link.
export function GroupTable({ scope }: { scope: CraftScope }) {
  const { data: book, intl } = scope;
  // One row a made thing, though several recipes may make it.
  const made = [...new Map(book.rows.map((row) => [row[0], row])).values()];
  const entries: Entry[] = [
    ...made.map((row) => ({ ids: [row[0]], row })),
    ...book.looseRows.map((ids) => ({ ids, row: null })),
  ];
  return (
    <PackSections
      intl={intl}
      items={entries}
      packOf={(e) => e.row?.[8] ?? book.items[e.ids[0]]?.pack ?? "Core"}
      render={(mine) => (
        <TableContainer>
          <StyledGroupTable size="small">
            <Head
              intl={intl}
              ids={["product"]}
              prefix="pages.database.craft.head"
            />
            <TableBody>
              {mine.map((e) => (
                <TableRow key={entries.indexOf(e)}>
                  <TableCell>
                    {e.ids.map((id) => (
                      <div key={id} id={wantOf(id)}>
                        <Thing scope={scope} id={id} />
                      </div>
                    ))}
                  </TableCell>
                  <ObtainCell scope={scope} ids={e.ids} row={e.row} />
                </TableRow>
              ))}
            </TableBody>
          </StyledGroupTable>
        </TableContainer>
      )}
    />
  );
}
