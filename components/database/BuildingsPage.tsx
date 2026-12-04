"use client";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";

import { DatabasePage } from "@/components/database/DatabasePage";
import {
  NameFilters,
  PackNote,
  useNameFilter,
} from "@/components/database/Filters";

// The buildings as the RimWorld generator writes them
// (`lib/rimworld/buildings.json`), each keyed by the game's def.
export enum BuildingKind {
  wall = "wall",
  door = "door",
  bed = "bed",
  cover = "cover",
  trap = "trap",
  turret = "turret",
  power = "power",
  temperature = "temperature",
}
export type Building = {
  def: string;
  label: string;
  pack: string;
  kind: BuildingKind;
  cost: { label: string; count: number }[];
  // So much of one material of these categories.
  stuff: { count: number; categories: string[] } | null;
  // At normal quality, from the material that gives the least to the most.
  hitPoints: number[];
  beauty: number[];
  work: number[];
  // Watts used above 0, made (at most) below 0.
  power: number | null;
  research: string | null;
};
export type BuildingsData = { buildings: Building[] };

const HEADS = [
  "building",
  "cost",
  "hitPoints",
  "beauty",
  "work",
  "power",
  "research",
] as const;

export interface IBuildingsPageProps {
  data: BuildingsData;
}

// The database's buildings and defences: a group a kind in the order a colony
// builds its defences and comforts (our own choice), by name within a group.
export function BuildingsPage({ data }: IBuildingsPageProps) {
  const intl = useIntl();
  const { control, shown, packs } = useNameFilter(data.buildings);
  const range = (pair: number[]) =>
    pair[0] === pair[1]
      ? intl.formatNumber(pair[0])
      : intl.formatMessage(
          { id: "pages.database.buildings.range" },
          { low: pair[0], high: pair[1] },
        );
  const cost = (b: Building) => [
    ...(b.stuff
      ? [
          intl.formatMessage(
            { id: "pages.database.buildings.stuff" },
            {
              count: b.stuff.count,
              categories: intl.formatList(b.stuff.categories, {
                type: "disjunction",
              }),
            },
          ),
        ]
      : []),
    ...b.cost.map((c) =>
      intl.formatMessage(
        { id: "pages.database.buildings.costItem" },
        { count: c.count, label: c.label },
      ),
    ),
  ];
  const sorted = [...shown].sort((a, b) => a.label.localeCompare(b.label));
  return (
    <DatabasePage page="buildings" crumb="archive.db.buildings">
      <NameFilters control={control} packs={packs} />
      {Object.values(BuildingKind).map((kind) => {
        const rows = sorted.filter((b) => b.kind === kind);
        return rows.length === 0 ? null : (
          <section key={kind}>
            <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
              <FormattedMessage id={`pages.database.buildings.group.${kind}`} />
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {HEADS.map((h) => (
                      <TableCell key={h}>
                        <FormattedMessage
                          id={`pages.database.buildings.head.${h}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((b) => (
                    <TableRow key={b.def} id={b.def}>
                      <TableCell>
                        {b.label}
                        <PackNote pack={b.pack} />
                      </TableCell>
                      <TableCell>
                        {cost(b).map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </TableCell>
                      <TableCell align="right">{range(b.hitPoints)}</TableCell>
                      <TableCell align="right">{range(b.beauty)}</TableCell>
                      <TableCell align="right">{range(b.work)}</TableCell>
                      <TableCell>
                        {b.power !== null && (
                          <FormattedMessage
                            id={
                              b.power < 0
                                ? "pages.database.buildings.makes"
                                : "pages.database.buildings.uses"
                            }
                            values={{ watts: Math.abs(b.power) }}
                          />
                        )}
                      </TableCell>
                      <TableCell>{b.research}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </section>
        );
      })}
    </DatabasePage>
  );
}
