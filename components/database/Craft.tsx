"use client";

import type { ReactNode } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import type { RecipeData, RecipeRow } from "@/lib/rimworld/craft";
import { BASE_PATH } from "@/lib/site";

// The parts of a crafting page shared by every group: the recipe's cells, the
// sections by DLC, and the table of what quality does.

export const RECIPE_HEADS = ["from", "bench", "research", "work"];

// The packs in the order they came out.
const PACK_ORDER = [
  "Core",
  "Royalty",
  "Ideology",
  "Biotech",
  "Anomaly",
  "Odyssey",
];

// A thing's name after its icon, framed as an inventory slot, when the book
// has icons; the name alone when it has none.
export function Thing({
  id,
  book,
  children,
}: {
  id: string;
  book: RecipeData;
  children: ReactNode;
}) {
  if (!book.icons || !book.sprite) {
    return <>{children}</>;
  }
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", my: 0.5 }}>
      <SlotTile
        tile={book.icons[id]}
        sprite={book.sprite}
        basePath={BASE_PATH}
      />
      <span>{children}</span>
    </Stack>
  );
}

// A thing's recipe as four cells: what it takes, where, what research and skill, how much work.
export function RecipeCells({
  row,
  book,
}: {
  row: RecipeRow | null;
  book: RecipeData;
}) {
  const intl = useIntl();
  if (!row) {
    return (
      <TableCell colSpan={4}>
        <FormattedMessage id="pages.database.craft.notMade" />
      </TableCell>
    );
  }
  const label = (id: string) => book.items[id]?.label ?? id;
  return (
    <>
      <TableCell>
        {row[2].map(([id, count], k) => (
          <Thing key={k} id={String(id).split("|")[0]} book={book}>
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
      <TableCell>
        {intl.formatList(
          row[4].map((b) => label(`thing:${b}`)),
          { type: "disjunction" },
        )}
      </TableCell>
      <TableCell>
        {intl.formatList(
          [
            ...(row[5] ? [book.research[row[5]] ?? row[5]] : []),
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
export function Head({ ids, prefix }: { ids: string[]; prefix: string }) {
  return (
    <TableHead>
      <TableRow>
        {ids.map((id) => (
          <TableCell key={id}>
            <FormattedMessage id={`${prefix}.${id}`} />
          </TableCell>
        ))}
        {RECIPE_HEADS.map((id) => (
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

// A generic crafting group by DLC: what each recipe makes, then its recipe;
// after them, the things no recipe makes.
export function GroupTable({ book }: { book: RecipeData }) {
  const label = (id: string) => book.items[id]?.label ?? id;
  const entries: { id: string; row: RecipeRow | null }[] = [
    ...book.rows.map((row) => ({ id: row[0], row })),
    ...(book.loose ?? []).map((id) => ({ id, row: null })),
  ];
  return (
    <PackSections
      items={entries}
      packOf={(e) => e.row?.[8] ?? book.items[e.id]?.pack ?? "Core"}
      render={(mine) => (
        <TableContainer>
          <Table size="small">
            <Head ids={["product"]} prefix="pages.database.craft.head" />
            <TableBody>
              {mine.map(({ id, row }, i) => (
                <TableRow key={`${id}-${i}`}>
                  <TableCell>
                    <Thing id={id} book={book}>
                      {row && row[1] !== 1 ? `${row[1]} × ` : null}
                      {label(id)}
                    </Thing>
                  </TableCell>
                  <RecipeCells row={row} book={book} />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    />
  );
}
