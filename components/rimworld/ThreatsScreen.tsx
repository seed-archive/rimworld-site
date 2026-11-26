"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine";
import { LineChart } from "@mui/x-charts/LineChart";
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { WASM_PATH } from "@/lib/rimworld/settings";

// The generator's threat calls (the game's points formula, ported).
interface ThreatModule {
  default: () => Promise<unknown>;
  threatPoints(...args: number[]): Float64Array;
  threatCurve(...args: number[]): Float64Array;
  threatThresholds(...args: number[]): Float64Array;
}

let wasm: Promise<ThreatModule> | null = null;
function loadWasm(): Promise<ThreatModule> {
  wasm ??= import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ WASM_PATH
  ).then(async (module: ThreatModule) => {
    await module.default();
    return module;
  });
  return wasm;
}

// The difficulties, Peaceful to Losing is fun, in the generator's order.
const DIFFICULTIES = [0, 1, 2, 3, 4, 5];
const STORYTELLERS = ["cassandra", "phoebe", "randy"];
// Randy's spread of a threat's points (the game's `randomPointsFactorRange`).
const RANDY_LOW = 0.5;
const RANDY_HIGH = 1.5;
// The generator computes adaptation for a colony with no losses when given a
// value below the game's floor of −60.
const NO_LOSSES = -1000;
// The chart: points every step of total wealth (our own choice).
const CHART_STEPS = 100;
const CHART_MIN_WEALTH = 300_000;
// The thresholds, in the generator's order; the DLC each needs, if any.
const THRESHOLDS: { id: string; dlc?: string }[] = [
  { id: "dropPods" },
  { id: "mechanoids" },
  { id: "infestation" },
  { id: "shipParts" },
  { id: "mechCluster", dlc: "Royalty" },
  { id: "siege" },
  { id: "sappers" },
  { id: "breachers" },
  { id: "problemCauser", dlc: "Royalty" },
  { id: "hateChanters", dlc: "Anomaly" },
  { id: "shamblers", dlc: "Anomaly" },
  { id: "revenant", dlc: "Anomaly" },
  { id: "pitGate", dlc: "Anomaly" },
];
// Lines drawn on the chart: one a distinct number of points (our own choice
// of which to draw).
const CHART_LINES = [300, 400, 500, 700];
// The points axis: a tick every hundred points (the thresholds are all whole
// hundreds or halves).
const Y_TICK = 100;

type Form = {
  items: number;
  buildings: number;
  creatures: number;
  colonists: number;
  day: number;
  difficulty: number;
  storyteller: string;
};

// An example colony a few seasons in (our own choice): Strive to survive.
const DEFAULTS: Form = {
  items: 40_000,
  buildings: 50_000,
  creatures: 10_000,
  colonists: 5,
  day: 60,
  difficulty: 3,
  storyteller: "cassandra",
};

const NUMBERS: (keyof Form)[] = [
  "items",
  "buildings",
  "creatures",
  "colonists",
  "day",
];

type Row = {
  points: number;
  day: number;
  colonists: number;
  wealth: number;
};

const money = (v: number) => (
  <FormattedNumber value={Math.round(v / 100) * 100} />
);

export function ThreatsScreen() {
  const intl = useIntl();
  const [module, setModule] = useState<ThreatModule | null>(null);
  const { control } = useForm<Form>({ defaultValues: DEFAULTS });
  const form = useWatch({ control }) as Form;

  useEffect(() => {
    void loadWasm().then(setModule);
  }, []);

  const randy = form.storyteller === "randy";
  const args = [
    form.items,
    form.buildings,
    form.creatures,
    form.colonists,
    form.day,
    form.difficulty,
    NO_LOSSES,
  ].map((v) => Number(v) || 0);
  const key = args.join(" ");

  const result = useMemo(() => {
    if (!module) {
      return null;
    }
    const a = key.split(" ").map(Number);
    const [points, , minHigh, adaptDays, storytellerWealth] =
      module.threatPoints(...a);
    const total = a[0] + a[1] + a[2];
    const maxWealth = Math.max(CHART_MIN_WEALTH, total * 2);
    const curve = module.threatCurve(...a, maxWealth, CHART_STEPS);
    const rows = (factor: number): Row[] => {
      const raw = module.threatThresholds(...a, factor);
      const out: Row[] = [];
      for (let i = 0; i + 4 <= raw.length; i += 4) {
        out.push({
          points: raw[i],
          day: raw[i + 1],
          colonists: raw[i + 2],
          wealth: raw[i + 3],
        });
      }
      return out;
    };
    return {
      points,
      minHigh,
      adaptDays,
      storytellerWealth,
      total,
      yTicks: Array.from(
        {
          length:
            Math.ceil(
              Math.max(...curve.filter((_, i) => i % 2 === 1)) / Y_TICK,
            ) + 1,
        },
        (_, i) => i * Y_TICK,
      ),
      x: Array.from(curve.filter((_, i) => i % 2 === 0)),
      y: Array.from(curve.filter((_, i) => i % 2 === 1)),
      rows: rows(1),
      rowsEarly: rows(RANDY_HIGH),
      rowsLate: rows(RANDY_LOW),
    };
  }, [module, key]);

  const t = (id: string) => intl.formatMessage({ id });

  return (
    <>
      <ArchiveBar />
      <Container component="main" maxWidth="lg" sx={{ py: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          <FormattedMessage id="pages.threats.title" />
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          <FormattedMessage id="pages.threats.lead" />
        </Typography>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "1fr 1fr",
              md: "repeat(4, 1fr)",
            },
            mb: 3,
          }}
        >
          {NUMBERS.map((name) => (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id={`threats-${name}`}
                  type="number"
                  size="small"
                  label={t(`pages.threats.fields.${name}`)}
                  slotProps={{ htmlInput: { min: 0 } }}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              )}
            />
          ))}
          <Controller
            name="difficulty"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                id="threats-difficulty"
                select
                size="small"
                label={t("pages.threats.fields.difficulty")}
                onChange={(e) => field.onChange(Number(e.target.value))}
              >
                {DIFFICULTIES.map((d) => (
                  <MenuItem key={d} value={d}>
                    <FormattedMessage id={`pages.threats.difficulties.${d}`} />
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="storyteller"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                id="threats-storyteller"
                select
                size="small"
                label={t("pages.threats.fields.storyteller")}
              >
                {STORYTELLERS.map((s) => (
                  <MenuItem key={s} value={s}>
                    <FormattedMessage id={`pages.threats.storytellers.${s}`} />
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Box>
        {result ? (
          <>
            <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
              <Typography variant="h6" component="p">
                {randy ? (
                  <FormattedMessage
                    id="pages.threats.pointsRandy"
                    values={{
                      low: Math.round(result.points * RANDY_LOW),
                      mid: Math.round(result.points),
                      high: Math.round(result.points * RANDY_HIGH),
                    }}
                  />
                ) : (
                  <FormattedMessage
                    id="pages.threats.points"
                    values={{ points: Math.round(result.points) }}
                  />
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage
                  id="pages.threats.explain"
                  values={{
                    total: money(result.total),
                    counted: money(result.storytellerWealth),
                    adapt: Math.round(result.adaptDays),
                    min: Math.round(result.minHigh),
                  }}
                />
              </Typography>
            </Paper>
            <Box sx={{ height: { xs: 560, md: 640 }, mb: 3 }}>
              <LineChart
                xAxis={[
                  {
                    data: result.x,
                    scaleType: "linear",
                    tickNumber: 6,
                    // Room for the tick labels under the axis's own label;
                    // with less the chart cuts every tick label to nothing.
                    height: 56,
                    label: t("pages.threats.axisWealth"),
                    valueFormatter: (v: number) =>
                      intl.formatMessage(
                        { id: "pages.threats.thousands" },
                        { k: Math.round(v / 1000) },
                      ),
                  },
                ]}
                yAxis={[
                  {
                    label: t("pages.threats.axisPoints"),
                    // A tick every hundred points: the thresholds' dashed
                    // lines fall on them, so they need no labels of their own.
                    tickInterval: result.yTicks,
                  },
                ]}
                series={[
                  {
                    data: result.y,
                    showMark: false,
                    label: t("pages.threats.series"),
                    valueFormatter: (v: number | null) =>
                      v === null ? "" : String(Math.round(v)),
                  },
                ]}
              >
                {CHART_LINES.map((p) => (
                  <ChartsReferenceLine
                    key={p}
                    y={p}
                    lineStyle={{ strokeDasharray: "4 4" }}
                  />
                ))}
                <ChartsReferenceLine
                  x={result.total}
                  label={t("pages.threats.you")}
                />
              </LineChart>
            </Box>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>
                    <FormattedMessage id="pages.threats.head.threat" />
                  </TableCell>
                  <TableCell align="right">
                    <FormattedMessage id="pages.threats.head.points" />
                  </TableCell>
                  <TableCell align="right">
                    <FormattedMessage id="pages.threats.head.day" />
                  </TableCell>
                  <TableCell align="right">
                    <FormattedMessage id="pages.threats.head.wealth" />
                  </TableCell>
                  <TableCell>
                    <FormattedMessage id="pages.threats.head.now" />
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {THRESHOLDS.map((th, i) => ({ th, i }))
                  // From the lowest threshold up; the day breaks a tie.
                  .sort(
                    (a, b) =>
                      result.rows[a.i].points - result.rows[b.i].points ||
                      result.rows[a.i].day - result.rows[b.i].day,
                  )
                  .map(({ th, i }) => {
                    const row = result.rows[i];
                    const early = result.rowsEarly[i];
                    const late = result.rowsLate[i];
                    const open =
                      result.points * (randy ? RANDY_HIGH : 1) >= row.points &&
                      form.day >= row.day &&
                      form.colonists >= row.colonists;
                    const wealth = (w: number) =>
                      w < 0 ? (
                        <FormattedMessage id="pages.threats.never" />
                      ) : (
                        money(w)
                      );
                    return (
                      <TableRow key={th.id}>
                        <TableCell>
                          <FormattedMessage
                            id={`pages.threats.thresholds.${th.id}`}
                          />
                          {th.dlc ? (
                            <Typography
                              component="span"
                              variant="caption"
                              color="text.secondary"
                            >
                              {` (${th.dlc})`}
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell align="right">{row.points}</TableCell>
                        <TableCell align="right">
                          {row.day > 0 ? row.day : "—"}
                        </TableCell>
                        <TableCell align="right">
                          {randy ? (
                            <>
                              {wealth(early.wealth)}
                              {" – "}
                              {wealth(late.wealth)}
                            </>
                          ) : (
                            wealth(row.wealth)
                          )}
                        </TableCell>
                        <TableCell>
                          <FormattedMessage
                            id={
                              open
                                ? "pages.threats.open"
                                : "pages.threats.closed"
                            }
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              <FormattedMessage id="pages.threats.notes" />
            </Typography>
          </>
        ) : (
          <Typography color="text.secondary">
            <FormattedMessage id="pages.threats.loading" />
          </Typography>
        )}
      </Container>
    </>
  );
}
