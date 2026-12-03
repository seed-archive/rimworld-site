"use client";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";

import {
  Head,
  PackSections,
  QualityTable,
  CraftingScope,
  ObtainCell,
  Thing,
} from "@/components/database/Craft";
import { DatabasePage } from "@/components/database/DatabasePage";
import type { Quality } from "@/components/database/WeaponsPage";
import type { RecipeData } from "@/lib/rimworld/craft";

// One armour piece as the RimWorld generator writes it (`lib/rimworld/armour.json`): armour at normal quality,
// sharp, blunt, heat, from the worst to the best material it can be made of.
export type Armour = {
  def: string;
  label: string;
  pack: string;
  tech: string | null;
  layers: string[];
  covers: string[];
  armour: number[];
  armourMax: number[];
  bestStuff: string | null;
};

// What quality changes on armour (`StatPart_Quality` of these stats).
const ARMOUR_QUALITY = [
  "ArmorRating_Sharp",
  "ArmorRating_Blunt",
  "ArmorRating_Heat",
  "Insulation_Cold",
  "MarketValue",
];

// The game's layer for what is worn on the head.
const HEAD_LAYER = "Overhead";
// The game's tech levels in order, for sorting within a DLC.
const TECH_ORDER = [
  "Neolithic",
  "Medieval",
  "Industrial",
  "Spacer",
  "Ultra",
  "Archotech",
];
const byTechThenSharp = (a: Armour, b: Armour) =>
  TECH_ORDER.indexOf(a.tech ?? "") - TECH_ORDER.indexOf(b.tech ?? "") ||
  a.armourMax[0] - b.armourMax[0];
const recipe = (book: RecipeData, def: string) =>
  book.rows.find((r) => r[0] === `thing:${def}`) ?? null;

function ArmourTable({ rows, book }: { rows: Armour[]; book: RecipeData }) {
  const intl = useIntl();
  const percent = (low: number, high: number) =>
    low === high
      ? intl.formatNumber(low, { style: "percent" })
      : `${intl.formatNumber(low, { style: "percent" })}–${intl.formatNumber(high, { style: "percent" })}`;
  return (
    <TableContainer sx={{ mb: 3 }}>
      <Table size="small">
        <Head
          ids={["name", "covers", "sharp", "blunt", "heat"]}
          prefix="pages.database.armour.head"
        />
        <TableBody>
          {rows.map((a) => (
            <TableRow key={a.def} id={a.def}>
              <TableCell>
                <Thing id={`thing:${a.def}`} />
              </TableCell>
              <TableCell>
                {intl.formatList(a.covers, { type: "conjunction" })}
              </TableCell>
              {[0, 1, 2].map((i) => (
                <TableCell key={i}>
                  {percent(a.armour[i], a.armourMax[i])}
                </TableCell>
              ))}
              <ObtainCell ids={[`thing:${a.def}`]} row={recipe(book, a.def)} />
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// The database's armour: what quality does first, then a section a DLC, body armour and headgear, each piece with
// its recipe.
export function ArmourPage(props: {
  armour: Armour[];
  book: RecipeData;
  quality: Quality;
}) {
  return (
    <DatabasePage page="armour" crumb="archive.armour">
      <QualityTable quality={props.quality} stats={ARMOUR_QUALITY} />
      <CraftingScope data={props.book}>
        <PackSections
          items={[...props.armour].sort(byTechThenSharp)}
          packOf={(a) => a.pack}
          render={(pieces) => (
            <>
              {[false, true].map((head) => {
                const rows = pieces.filter(
                  (a) => a.layers.includes(HEAD_LAYER) === head,
                );
                return rows.length ? (
                  <div key={String(head)}>
                    <Typography variant="h6" component="h3" gutterBottom>
                      <FormattedMessage
                        id={
                          head
                            ? "pages.database.armour.headgear"
                            : "pages.database.armour.body"
                        }
                      />
                    </Typography>
                    <ArmourTable rows={rows} book={props.book} />
                  </div>
                ) : null;
              })}
            </>
          )}
        />
      </CraftingScope>
    </DatabasePage>
  );
}
