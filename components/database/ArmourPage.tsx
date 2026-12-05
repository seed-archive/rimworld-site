import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { IntlShape } from "react-intl";

import {
  type CraftScope,
  Head,
  ObtainCell,
  PackSections,
  QualityTable,
  Thing,
} from "@/components/database/Craft";
import { DatabasePage } from "@/components/database/DatabasePage";
import type { Quality } from "@/components/database/WeaponsPage";
import { type RecipeData, recipeOf } from "@/lib/rimworld/recipe-book";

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

function ArmourTable({ rows, scope }: { rows: Armour[]; scope: CraftScope }) {
  const { data: book, intl } = scope;
  const percent = (low: number, high: number) =>
    low === high
      ? intl.formatNumber(low, { style: "percent" })
      : `${intl.formatNumber(low, { style: "percent" })}–${intl.formatNumber(high, { style: "percent" })}`;
  return (
    <TableContainer sx={{ mb: 3 }}>
      <Table size="small">
        <Head
          intl={intl}
          ids={["name", "covers", "sharp", "blunt", "heat"]}
          prefix="pages.database.armour.head"
        />
        <TableBody>
          {rows.map((a) => (
            <TableRow key={a.def} id={a.def}>
              <TableCell>
                <Thing scope={scope} id={`thing:${a.def}`} />
              </TableCell>
              <TableCell>
                {intl.formatList(a.covers, { type: "conjunction" })}
              </TableCell>
              {[0, 1, 2].map((i) => (
                <TableCell key={i}>
                  {percent(a.armour[i], a.armourMax[i])}
                </TableCell>
              ))}
              <ObtainCell
                scope={scope}
                ids={[`thing:${a.def}`]}
                row={recipeOf(book, a.def)}
              />
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// The database's armour: what quality does first, then a section a DLC, body armour and headgear, each piece with
// its recipe. It renders on the server (`intl` is `serverIntl`): no filter, so
// the rows reach the browser once, as HTML.
export function ArmourPage(props: {
  intl: IntlShape;
  armour: Armour[];
  book: RecipeData;
  quality: Quality;
}) {
  const { intl } = props;
  const scope = { data: props.book, intl };
  return (
    <DatabasePage page="armour" crumb="archive.armour">
      <QualityTable
        intl={intl}
        quality={props.quality}
        stats={ARMOUR_QUALITY}
      />
      <PackSections
        intl={intl}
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
                    {intl.formatMessage({
                      id: head
                        ? "pages.database.armour.headgear"
                        : "pages.database.armour.body",
                    })}
                  </Typography>
                  <ArmourTable rows={rows} scope={scope} />
                </div>
              ) : null;
            })}
          </>
        )}
      />
    </DatabasePage>
  );
}
