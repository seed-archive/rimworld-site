"use client";

import { createContext, type ReactNode, useContext } from "react";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import type { RecipeData, RecipeRow } from "@/lib/rimworld/craft";
import { BASE_PATH } from "@/lib/site";

import { StyledGroupTable } from "./styled";

// The parts of a crafting page shared by every group: the recipe's cells, the
// sections by DLC, and the table of what quality does.

// The recipe's columns; a table that names the benches above its recipes
// leaves out `bench`.
const RECIPE_HEADS = ["from", "bench", "research", "work"];

// The packs in the order they came out.
const PACK_ORDER = [
  "Core",
  "Royalty",
  "Ideology",
  "Biotech",
  "Anomaly",
  "Odyssey",
];

// The page's data, for the cells that name things, draw their icons and say
// where an uncrafted thing comes from.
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
  const data = usePageData();
  const intl = useIntl();
  const of = ids.flatMap((id) => data.sources[id] ?? []);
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
                  : data.sourceLabels[`${kind}:${name}`]) ??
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

// The page's data for the recipe cells and things under it.
export function CraftingScope(props: {
  data: RecipeData;
  children: ReactNode;
}) {
  return (
    <PageData.Provider value={props.data}>{props.children}</PageData.Provider>
  );
}

// The page's data; every recipe cell stands in a `CraftingScope`.
function usePageData(): RecipeData {
  const data = useContext(PageData);
  if (!data) {
    throw new Error("A recipe cell outside CraftingScope");
  }
  return data;
}

// A thing's name after its icon, framed as an inventory slot, when the page
// has icons; the name alone when it has none. `children` replaces the name.
export function Thing(props: {
  id: string;
  count?: number;
  children?: ReactNode;
}) {
  const data = usePageData();
  const name = (
    <>
      {props.count && props.count !== 1 ? `${props.count} × ` : null}
      {data.items[props.id]?.label ?? props.id}
    </>
  );
  if (!data.icons || !data.sprite) {
    return <span>{props.children ?? name}</span>;
  }
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", my: 0.5 }}>
      <SlotTile
        tile={data.icons[props.id]}
        sprite={data.sprite}
        basePath={BASE_PATH}
      />
      <span>{props.children ?? name}</span>
    </Stack>
  );
}

// A thing's recipe as its cells: what it takes, where (unless the table names
// the bench above), what research and skill, how much work; or, when nothing
// makes it, where it comes from across them.
export function RecipeCells(props: {
  id: string;
  row: RecipeRow | null;
  station?: boolean;
}) {
  const data = usePageData();
  const intl = useIntl();
  const { row } = props;
  const station = props.station ?? true;
  if (!row) {
    return (
      <TableCell colSpan={station ? 4 : 3}>
        <Sources ids={[props.id]} />
      </TableCell>
    );
  }
  const label = (id: string) => data.items[id]?.label ?? id;
  return (
    <>
      <TableCell>
        {row[2].map(([id, count], k) => (
          <Thing key={k} id={String(id).split("|")[0]}>
            {row[7]
              ? intl.formatMessage(
                  { id: "pages.database.craft.nutrition" },
                  { count: Number(count) },
                )
              : `${count} × `}
            {intl.formatList(String(id).split("|").map(label), {
              type: "disjunction",
            })}
          </Thing>
        ))}
      </TableCell>
      {station ? (
        <TableCell>
          {intl.formatList(
            row[4].map((b) => label(`thing:${b}`)),
            { type: "disjunction" },
          )}
        </TableCell>
      ) : null}
      <TableCell>
        {intl.formatList(
          [
            ...(row[5] ? [data.research[row[5]] ?? row[5]] : []),
            ...(row[6]
              ? [
                  intl.formatMessage(
                    { id: "pages.database.craft.skill" },
                    { skill: String(row[6][0]), level: Number(row[6][1]) },
                  ),
                ]
              : []),
          ],
          { type: "unit" },
        ) || "—"}
      </TableCell>
      <TableCell>{intl.formatNumber(row[3])}</TableCell>
    </>
  );
}

// A table head of the page's own columns, then the recipe's.
export function Head(props: {
  ids: string[];
  prefix: string;
  station?: boolean;
}) {
  const station = props.station ?? true;
  return (
    <TableHead>
      <TableRow>
        {props.ids.map((id) => (
          <TableCell key={id}>
            <FormattedMessage id={`${props.prefix}.${id}`} />
          </TableCell>
        ))}
        {RECIPE_HEADS.filter((id) => station || id !== "bench").map((id) => (
          <TableCell key={id}>
            <FormattedMessage id={`pages.database.craft.head.${id}`} />
          </TableCell>
        ))}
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
              <Head
                ids={["product"]}
                prefix="pages.database.craft.head"
                station={false}
              />
              <TableBody>
                {[...new Set(mine.map(stationsOf))].map((key) => [
                  key ? (
                    <TableRow key={`stations-${key}`}>
                      {/* The product and the recipe's columns but the bench. */}
                      <TableCell colSpan={RECIPE_HEADS.length}>
                        <Typography variant="subtitle2" component="h3">
                          {stationsLine(key)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null,
                  ...mine
                    .filter((e) => stationsOf(e) === key)
                    .map((e) => (
                      <TableRow key={entries.indexOf(e)}>
                        <TableCell>
                          {e.ids.map((id) => (
                            <Thing key={id} id={id} count={e.row?.[1]} />
                          ))}
                        </TableCell>
                        {e.row ? (
                          <RecipeCells
                            id={e.ids[0]}
                            row={e.row}
                            station={false}
                          />
                        ) : (
                          <TableCell colSpan={RECIPE_HEADS.length - 1}>
                            <Sources ids={e.ids} />
                          </TableCell>
                        )}
                      </TableRow>
                    )),
                ])}
              </TableBody>
            </StyledGroupTable>
          </TableContainer>
        )}
      />
    </CraftingScope>
  );
}
