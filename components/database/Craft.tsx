"use client";

import { type ReactNode, useCallback, useMemo } from "react";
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
import type { RecipeData, RecipeRow } from "@/lib/rimworld/craft";
import { BASE_PATH } from "@/lib/site";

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
          `${BASE_PATH}/${lang}/database/${page}#${anchorOf(item)}`,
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
      {props.children}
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
// nothing makes it.
export function RecipeCell(props: { row: RecipeRow | null }) {
  return (
    <TableCell>
      {props.row ? (
        <RecipeLine recipe={recipeOf(props.row)} />
      ) : (
        <FormattedMessage id="pages.database.craft.notMade" />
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

// A generic crafting group by DLC: what each recipe makes, then its recipe;
// after them, the things no recipe makes.
export function GroupTable({ book }: { book: RecipeData }) {
  const entries: { id: string; row: RecipeRow | null }[] = [
    ...book.rows.map((row) => ({ id: row[0], row })),
    ...(book.loose ?? []).map((id) => ({ id, row: null })),
  ];
  return (
    <CraftingScope data={book}>
      <PackSections
        items={entries}
        packOf={(e) => e.row?.[8] ?? book.items[e.id]?.pack ?? "Core"}
        render={(mine) => (
          <TableContainer>
            <Table size="small">
              <Head ids={["product"]} prefix="pages.database.craft.head" />
              <TableBody>
                {mine.map(({ id, row }, i) => (
                  <TableRow
                    key={`${id}-${i}`}
                    // A thing's anchor on its first row, its window's link home.
                    id={
                      mine.findIndex((e) => e.id === id) === i
                        ? anchorOf(id)
                        : undefined
                    }
                  >
                    <TableCell>
                      <Thing id={id} count={row?.[1]} />
                    </TableCell>
                    <RecipeCell row={row} />
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      />
    </CraftingScope>
  );
}
