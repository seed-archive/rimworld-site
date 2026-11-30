"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { useParams } from "next/navigation";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";
import {
  CraftingProvider,
  ItemSlot,
  RecipeLine,
} from "@seed-archive/ui/crafting";

import { anchorOf, recipeOf, sheetsOf, toBook } from "@/lib/crafting";
import { databaseHref } from "@/lib/menu";
import type { RecipeData, RecipeRow } from "@/lib/rimworld/craft";
import { BASE_PATH } from "@/lib/site";

import { StyledGroupTable } from "./styled";

// The parts of a crafting page shared by every group: the recipe book of the
// page and its item window, the recipe's cell, the sections by DLC, and the
// table of what quality does. The recipe is drawn by the archive's shared
// crafting components (`@seed-archive/ui/crafting`).

// The packs in the order they came out.
const PACK_ORDER = [
  "Core",
  "Royalty",
  "Ideology",
  "Biotech",
  "Anomaly",
  "Odyssey",
];

// What the game files say of a thing beside its recipes, in its window: the
// DLC it comes from.
function ItemFacts(props: { data: RecipeData; id: string }) {
  const pack = props.data.items[props.id]?.pack;
  return pack ? (
    <Typography variant="body2" color="text.secondary">
      <FormattedMessage id={`pages.database.craft.pack.${pack}`} />
    </Typography>
  ) : null;
}

// The page's data, for the cells that say where an uncrafted thing comes from.
const PageData = createContext<RecipeData | null>(null);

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
function Sources({ ids }: { ids: string[] }) {
  const data = useContext(PageData);
  const intl = useIntl();
  const of = ids.flatMap((id) => data?.sources[id] ?? []);
  if (!of.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        <FormattedMessage id="pages.database.craft.notMade" />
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
                  : data?.sourceLabels[`${kind}:${name}`]) ??
                // A place, a set, or a town's trader, which the game leaves
                // unnamed: the site's own name for it.
                intl.formatMessage({
                  id: `pages.database.sources.${kind === "trade" ? "town" : "place"}.${name}`,
                }),
            );
          return (
            <Typography key={kind} variant="body2" component="div">
              <FormattedMessage
                id={`pages.database.sources.kind.${kind}`}
                values={{
                  b: (chunks) => <b>{chunks}</b>,
                  list: intl.formatList([...new Set(names)], {
                    type: "conjunction",
                  }),
                }}
              />
            </Typography>
          );
        },
      )}
    </>
  );
}

// A page's recipe book, built in the browser from what the page sent, for
// the shared crafting components under it; the package holds the window a
// click on any thing opens.
export function CraftingScope(props: {
  data: RecipeData;
  children: ReactNode;
}) {
  const { lang } = useParams<{ lang: string }>();
  const { data } = props;
  const book = useMemo(
    () =>
      toBook(
        data,
        (page, item) =>
          `${BASE_PATH}/${lang}${databaseHref(page)}#${anchorOf(item)}`,
      ),
    [data, lang],
  );
  const sheets = useMemo(() => sheetsOf(data), [data]);
  const facts = useCallback(
    (item: string) => <ItemFacts data={data} id={item} />,
    [data],
  );
  return (
    <CraftingProvider
      book={book}
      sheets={sheets}
      basePath={BASE_PATH}
      facts={facts}
    >
      <PageData.Provider value={data}>{props.children}</PageData.Provider>
    </CraftingProvider>
  );
}

// A thing in its slot, its window a click away.
export function Thing(props: { id: string; count?: number }) {
  return (
    <ItemSlot
      item={props.id}
      amount={props.count && props.count !== 1 ? { n: props.count } : undefined}
    />
  );
}

// A thing's recipe in one cell (the archive's shared recipe line), or that
// nothing makes it and where it comes from. A table that names the stations
// above its recipes leaves them out of the line.
export function RecipeCell(props: {
  id: string;
  row: RecipeRow | null;
  station?: boolean;
}) {
  return (
    <TableCell>
      {props.row ? (
        <RecipeLine recipe={recipeOf(props.row)} station={props.station} />
      ) : (
        <Sources ids={[props.id]} />
      )}
    </TableCell>
  );
}

// A table head of the page's own columns, then the recipe's.
export function Head({ ids, prefix }: { ids: string[]; prefix: string }) {
  return (
    <TableHead>
      <TableRow>
        {ids.map((id) => (
          <TableCell key={id}>
            <FormattedMessage id={`${prefix}.${id}`} />
          </TableCell>
        ))}
        <TableCell>
          <FormattedMessage id="pages.database.craft.head.recipe" />
        </TableCell>
      </TableRow>
    </TableHead>
  );
}

// Items split into one section a DLC, in the order the DLCs came out.
export function PackSections<T>(props: {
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
              <FormattedMessage id={`pages.database.craft.pack.${pack}`} />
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
  quality: Record<string, { factors: number[]; maxGain: (number | null)[] }>;
  stats: string[];
}) {
  const intl = useIntl();
  return (
    <section>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        <FormattedMessage id="pages.database.quality.title" />
      </Typography>
      <Typography gutterBottom>
        <FormattedMessage id="pages.database.quality.text" />
      </Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>
                <FormattedMessage id="pages.database.quality.level" />
              </TableCell>
              {props.stats.map((s) => (
                <TableCell key={s}>
                  <FormattedMessage id={`pages.database.quality.stat.${s}`} />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {QUALITY_LEVELS.map((level, i) => (
              <TableRow key={level}>
                <TableCell>
                  <FormattedMessage
                    id={`pages.database.quality.levels.${level}`}
                  />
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

// The stations of a recipe, by which a section's recipes are grouped (the
// owner, 2026-11-30: recipes grouped by where they are made, not each line
// naming its stations); none for the things no recipe makes.
const stationsOf = (e: Entry) => e.row?.[4].join("|") ?? "";

// A generic crafting group by DLC: in each, the recipes grouped by their
// stations, each group under a line naming them, then the things no recipe
// makes, things that come from the same places sharing a row.
export function GroupTable({ book }: { book: RecipeData }) {
  const intl = useIntl();
  const entries: Entry[] = [
    ...book.rows.map((row) => ({ ids: [row[0]], row })),
    ...book.looseRows.map((ids) => ({ ids, row: null })),
  ];
  // A thing's anchor on its first row, its window's link home.
  const anchored = new Map<Entry, string>();
  for (const e of entries) {
    if (![...anchored.values()].includes(e.ids[0])) {
      anchored.set(e, e.ids[0]);
    }
  }
  const stationsLine = (key: string) =>
    intl.formatList(
      key.split("|").map((b) => book.items[`thing:${b}`]?.label ?? b),
      { type: "unit" },
    );
  return (
    <CraftingScope data={book}>
      <PackSections
        items={entries}
        packOf={(e) => e.row?.[8] ?? book.items[e.ids[0]]?.pack ?? "Core"}
        render={(mine) => (
          <TableContainer>
            <StyledGroupTable size="small">
              <Head ids={["product"]} prefix="pages.database.craft.head" />
              <TableBody>
                {[...new Set(mine.map(stationsOf))].map((key) => [
                  key ? (
                    <TableRow key={`stations-${key}`}>
                      <TableCell colSpan={2}>
                        <Typography variant="subtitle2" component="h3">
                          {stationsLine(key)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null,
                  ...mine
                    .filter((e) => stationsOf(e) === key)
                    .map((e) => {
                      const anchor = anchored.get(e);
                      return (
                        <TableRow
                          key={entries.indexOf(e)}
                          id={anchor ? anchorOf(anchor) : undefined}
                        >
                          <TableCell>
                            {e.ids.map((id) => (
                              <Thing key={id} id={id} count={e.row?.[1]} />
                            ))}
                          </TableCell>
                          {e.row ? (
                            <RecipeCell
                              id={e.ids[0]}
                              row={e.row}
                              station={false}
                            />
                          ) : (
                            <TableCell>
                              <Sources ids={e.ids} />
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    }),
                ])}
              </TableBody>
            </StyledGroupTable>
          </TableContainer>
        )}
      />
    </CraftingScope>
  );
}
