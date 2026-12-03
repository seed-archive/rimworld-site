"use client";

import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, type IntlShape, useIntl } from "react-intl";

import { DatabasePage } from "@/components/database/DatabasePage";

// The plants as the RimWorld generator writes them
// (`lib/rimworld/plants.json`): every plant but stumps, in the game's English
// labels, each keyed by the game's def.
export type Plant = {
  def: string;
  label: string;
  pack: string;
  description: string;
  // `PlantPurpose`: Food, Health, Beauty, Misc.
  purpose: string;
  // `sowTags`: Ground, Hydroponic, DecorativeGround…; empty when it cannot be
  // sown.
  sow: string[];
  sowSkill: number;
  research: string[];
  // Days of growth at full growth rate, and how long it lives.
  growDays: number;
  lifespanDays: number;
  fertilityMin: number;
  fertilitySensitivity: number;
  ignoresFertility: boolean;
  // The light it starts to grow in and grows fully in, 0–1.
  glow: number[];
  // °C, four: it grows above the first and below the last, fully between the
  // middle two.
  temperatures: number[];
  harvest: string | null;
  harvestLabel: string;
  yield: number;
  // The nutrition and market value of one unit of the harvest.
  nutrition: number;
  value: number;
  harvestMinGrowth: number;
  // The growth a harvest leaves it at (a bush that regrows); 0 when the
  // harvest takes the plant.
  regrowsTo: number;
  tree: boolean;
  cave: boolean;
  pollution: string;
  wild: { biome: string; label: string; commonality: number }[];
  comps: string[];
};
export type PlantsData = { plants: Plant[] };

// A plant grows only between a quarter and four fifths of the day
// (`Plant.Resting`): 55 % of the clock, so a plant of `growDays` takes
// `growDays / 0.55` calendar days at full rate.
const GROWING_SHARE = 0.55;
// The comps that are no special trait: every tree heals, and forbidding is a
// player's tool.
const PLAIN_COMPS = new Set([
  "SelfhealHitpoints",
  "PlaySoundOnDestroy",
  "ToggleDrawAffectedMeditationFoci",
]);

enum Group {
  special = "special",
  crops = "crops",
  trees = "trees",
  wild = "wild",
}

function groupOf(p: Plant): Group {
  if (p.comps.some((c) => !PLAIN_COMPS.has(c))) {
    return Group.special;
  }
  if (p.sow.length > 0 && !p.tree) {
    return Group.crops;
  }
  return p.tree ? Group.trees : Group.wild;
}

// Calendar days from sowing to a full harvest, or from one harvest to the next
// for a plant that regrows.
const cycleDays = (p: Plant) =>
  (p.growDays * (1 - p.regrowsTo)) / GROWING_SHARE;

// "" is every value of a filter.
type Filter = { text: string; pack: string };
const ANY = "";
const HEADS = [
  "plant",
  "pack",
  "sown",
  "grows",
  "harvest",
  "soil",
  "light",
  "temperature",
  "pollution",
  "wild",
  "special",
] as const;

function harvestText(intl: IntlShape, p: Plant): string {
  if (p.harvest === null || p.yield === 0) {
    return "";
  }
  return intl.formatMessage(
    {
      id:
        p.nutrition > 0
          ? "pages.database.plants.harvestFood"
          : "pages.database.plants.harvestThing",
    },
    {
      amount: p.yield,
      label: p.harvestLabel,
      nutrition: intl.formatNumber(p.yield * p.nutrition, {
        maximumFractionDigits: 2,
      }),
      perDay: intl.formatNumber((p.yield * p.nutrition) / cycleDays(p), {
        maximumFractionDigits: 3,
      }),
    },
  );
}

// The database's plants: every plant in groups (special, crops, trees, wild),
// by name within a group; each row's id is the def.
export function PlantsPage({ data }: { data: PlantsData }) {
  const intl = useIntl();
  const { control } = useForm<Filter>({
    defaultValues: { text: "", pack: ANY },
  });
  const filter = useWatch({ control }) as Filter;
  const text = filter.text.trim().toLowerCase();
  const shown = data.plants
    .filter(
      (p) =>
        (filter.pack === ANY || p.pack === filter.pack) &&
        (text === "" || p.label.toLowerCase().includes(text)),
    )
    .sort((a, b) => a.label.localeCompare(b.label));
  const packs = [...new Set(data.plants.map((p) => p.pack))];
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `pages.database.plants.${id}` }, values);
  const sown = (p: Plant) =>
    p.sow.length === 0
      ? t("notSown")
      : [
          p.sow.includes("Hydroponic") ? t("hydroponic") : t("ground"),
          p.sowSkill > 0 ? t("skill", { level: p.sowSkill }) : null,
          ...p.research.map((r) => t("research", { project: r })),
        ]
          .filter((l) => l !== null)
          .join("; ");
  return (
    <DatabasePage page="plants" crumb="archive.db.plants">
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ my: 3, flexWrap: "wrap" }}
        useFlexGap
      >
        <Controller
          name="text"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              label={t("filter.text")}
              sx={{ minWidth: 220 }}
            />
          )}
        />
        <Controller
          name="pack"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              size="small"
              label={t("filter.pack")}
              sx={{ minWidth: 180 }}
              slotProps={{
                inputLabel: { shrink: true },
                select: { displayEmpty: true },
              }}
            >
              <MenuItem value={ANY}>{t("filter.any")}</MenuItem>
              {packs.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Stack>
      {Object.values(Group).map((group) => {
        const plants = shown.filter((p) => groupOf(p) === group);
        if (plants.length === 0) {
          return null;
        }
        return (
          <section key={group}>
            <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
              <FormattedMessage id={`pages.database.plants.group.${group}`} />
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {HEADS.map((h) => (
                      <TableCell key={h}>
                        <FormattedMessage
                          id={`pages.database.plants.head.${h}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {plants.map((p) => (
                    <TableRow key={p.def} id={p.def}>
                      <TableCell>{p.label}</TableCell>
                      <TableCell>{p.pack}</TableCell>
                      <TableCell>{sown(p)}</TableCell>
                      <TableCell align="right">
                        {t(p.regrowsTo > 0 ? "regrows" : "days", {
                          days: intl.formatNumber(cycleDays(p), {
                            maximumFractionDigits: 1,
                          }),
                        })}
                      </TableCell>
                      <TableCell>{harvestText(intl, p)}</TableCell>
                      <TableCell>
                        {p.ignoresFertility
                          ? t("anySoil")
                          : t("soil", {
                              min: intl.formatNumber(p.fertilityMin, {
                                style: "percent",
                              }),
                              sensitivity: intl.formatNumber(
                                p.fertilitySensitivity,
                                { style: "percent" },
                              ),
                            })}
                      </TableCell>
                      <TableCell>
                        {t("light", {
                          min: intl.formatNumber(p.glow[0], {
                            style: "percent",
                          }),
                        })}
                      </TableCell>
                      <TableCell>
                        {t("temperature", {
                          low: p.temperatures[1],
                          high: p.temperatures[2],
                          min: p.temperatures[0],
                          max: p.temperatures[3],
                        })}
                      </TableCell>
                      <TableCell>{t(`pollution.${p.pollution}`)}</TableCell>
                      <TableCell>
                        {[
                          ...p.wild.map((w) => w.label),
                          ...(p.cave ? [t("caves")] : []),
                        ].join(", ")}
                      </TableCell>
                      <TableCell>
                        {p.comps
                          .filter((c) => !PLAIN_COMPS.has(c))
                          .map((c) =>
                            intl.formatMessage({
                              id: `pages.database.plants.comp.${c}`,
                              defaultMessage: c,
                            }),
                          )
                          .join("; ")}
                      </TableCell>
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
