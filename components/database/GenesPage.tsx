"use client";

import Link from "@/components/LocaleLink";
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
import type { ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, type IntlShape, useIntl } from "react-intl";

import { DatabasePage } from "@/components/database/DatabasePage";
import { Picture } from "@/components/database/Picture";
import { signed, value } from "@/lib/rimworld/format";

// The genes as the RimWorld generator writes them (`lib/rimworld/genes.json`),
// in the game's order. An effect is a kind and its fields, in the game's
// English labels.
export type Effect = (string | number)[];
// name, label, category, complexity, metabolism, archite, pack, effects,
// exclusion tags, prerequisite.
export type Gene = [
  string,
  string,
  string,
  number,
  number,
  number,
  string,
  Effect[],
  string[],
  string | null,
];
// name, label, pack, inherited, genes.
export type Xenotype = [string, string, string, boolean, string[]];
export type GenesData = {
  // Metabolism against the factor on hunger, points of a straight-line curve.
  metabolism: number[][];
  categories: string[][];
  genes: Gene[];
  xenotypes: Xenotype[];
};

// "" is every value of a filter.
type Filter = {
  text: string;
  category: string;
  pack: string;
  xenotype: string;
};
const ANY = "";
const EFFECTS_WIDTH = 260;

// The curve's value at x, linear between its points and flat beyond them.
function onCurve(points: number[][], x: number) {
  if (x <= points[0][0]) {
    return points[0][1];
  }
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (x <= x1) {
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return points[points.length - 1][1];
}

// One effect as its own message, as text (the filter searches it too).
function effectText(intl: IntlShape, effect: Effect): string {
  const [kind, ...f] = effect;
  const say = (key: string, values: Record<string, string | number> = {}) =>
    intl.formatMessage({ id: `pages.database.genes.${key}` }, values);
  switch (kind) {
    case "stat":
    case "capacity":
      return say(`effect.${kind}`, {
        label: f[0],
        value: value(intl, String(f[1]), Number(f[2]), String(f[3] ?? "")),
      });
    case "if":
      return say(`if.${f[0]}`, {
        label: f[2],
        value: value(intl, String(f[3]), Number(f[4]), String(f[5])),
      });
    case "damage":
    case "addiction":
    case "overdose":
    case "tolerance":
      return say(`effect.${kind}`, {
        label: f[0],
        value: value(intl, "×", Number(f[1])),
      });
    case "aptitude":
      return say("effect.aptitude", {
        label: f[0],
        value: intl.formatNumber(Number(f[1]), signed),
      });
    case "passion":
      return say(`passion.${f[1]}`, { label: f[0] });
    case "factor":
      return say(`factor.${f[0]}`, { value: value(intl, "×", Number(f[1])) });
    case "flag":
      return say(`flag.${f[0]}`);
    case "work":
      return say(`work.${f[0]}`);
    case "text":
      return String(f[0]);
    default:
      return say(`effect.${kind}`, { label: f[0] });
  }
}

// The database's genes (the owner, 2026-11-29: a list to filter; how to handle
// genes is the Genes guide): every gene, then every xenotype.
export function GenesPage({ data }: { data: GenesData }) {
  const intl = useIntl();
  const { control } = useForm<Filter>({
    defaultValues: { text: "", category: ANY, pack: ANY, xenotype: ANY },
  });
  const filter = useWatch({ control }) as Filter;
  const byName = new Map(data.genes.map((g) => [g[0], g]));
  const categoryLabel = new Map(data.categories.map(([k, l]) => [k, l]));
  const carriers = new Map<string, string[]>();
  for (const [, label, , , genes] of data.xenotypes) {
    for (const g of genes) {
      carriers.set(g, [...(carriers.get(g) ?? []), label]);
    }
  }
  const lines = (g: Gene) => [
    ...g[7].map((e) => effectText(intl, e)),
    ...(g[9]
      ? [
          intl.formatMessage(
            { id: "pages.database.genes.requires" },
            { gene: byName.get(g[9])?.[1] ?? g[9] },
          ),
        ]
      : []),
  ];
  const text = filter.text.trim().toLowerCase();
  const xenotypeGenes = data.xenotypes.find(
    (x) => x[0] === filter.xenotype,
  )?.[4];
  const shown = data.genes.filter(
    (g) =>
      (filter.category === ANY || g[2] === filter.category) &&
      (filter.pack === ANY || g[6] === filter.pack) &&
      (!xenotypeGenes || xenotypeGenes.includes(g[0])) &&
      (text === "" ||
        [g[1], ...lines(g)].some((s) => s.toLowerCase().includes(text))),
  );
  const packs = [...new Set(data.genes.map((g) => g[6]))];
  const hunger = (m: number) =>
    `×${intl.formatNumber(onCurve(data.metabolism, m), { maximumFractionDigits: 2 })}`;
  const sign = (v: number) => (v === 0 ? "—" : intl.formatNumber(v, signed));
  const label = (id: string) =>
    intl.formatMessage({ id: `pages.database.genes.filter.${id}` });
  const select = (
    name: "category" | "pack" | "xenotype",
    options: [string, string][],
  ) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          select
          size="small"
          label={label(name)}
          sx={{ minWidth: 180 }}
          slotProps={{
            inputLabel: { shrink: true },
            select: { displayEmpty: true },
          }}
        >
          <MenuItem value={ANY}>
            <FormattedMessage id="pages.database.genes.filter.any" />
          </MenuItem>
          {options.map(([v, l]) => (
            <MenuItem key={v} value={v}>
              {l}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );
  const head = (ids: string[]) => (
    <TableHead>
      <TableRow>
        {ids.map((h) => (
          <TableCell key={h}>
            <FormattedMessage id={`pages.database.genes.head.${h}`} />
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
  return (
    <DatabasePage page="genes" crumb="archive.genes">
      <Typography gutterBottom>
        <FormattedMessage
          id="pages.database.genes.guide"
          values={{
            link: (chunks: ReactNode[]) => (
              <Link href="/guides/biotech/genes">{chunks}</Link>
            ),
          }}
        />
      </Typography>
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
              label={label("text")}
              sx={{ minWidth: 220 }}
            />
          )}
        />
        {select(
          "category",
          data.categories
            .filter(([k]) => data.genes.some((g) => g[2] === k))
            .map(([k, l]) => [k, l]),
        )}
        {select(
          "pack",
          packs.map((p) => [p, p]),
        )}
        {select(
          "xenotype",
          data.xenotypes
            .filter((x) => x[4].length > 0)
            .map((x) => [x[0], x[1]]),
        )}
      </Stack>
      <TableContainer>
        <Table size="small">
          {head([
            "gene",
            "category",
            "pack",
            "complexity",
            "metabolism",
            "archite",
            "effects",
            "xenotypes",
          ])}
          <TableBody>
            {shown.map((g) => (
              <TableRow key={g[0]} id={g[0]}>
                <TableCell>
                  <Picture sheet="genes" def={g[0]}>
                    {g[1]}
                  </Picture>
                </TableCell>
                <TableCell>{categoryLabel.get(g[2]) ?? g[2]}</TableCell>
                <TableCell>{g[6]}</TableCell>
                <TableCell align="right">{g[3]}</TableCell>
                <TableCell align="right">{sign(g[4])}</TableCell>
                <TableCell align="right">{g[5] || "—"}</TableCell>
                <TableCell sx={{ minWidth: EFFECTS_WIDTH }}>
                  {lines(g).map((l, i) => (
                    <div key={i}>{l}</div>
                  ))}
                </TableCell>
                <TableCell>
                  {intl.formatList(carriers.get(g[0]) ?? [])}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        <FormattedMessage id="pages.database.genes.xenotypes" />
      </Typography>
      <TableContainer>
        <Table size="small">
          {head([
            "xenotype",
            "pack",
            "inherited",
            "complexity",
            "metabolism",
            "hunger",
            "archite",
            "genes",
          ])}
          <TableBody>
            {data.xenotypes.map(([name, xenotype, pack, inherited, genes]) => {
              const own = genes
                .map((g) => byName.get(g))
                .filter((g): g is Gene => !!g);
              const sum = (i: 3 | 4 | 5) => own.reduce((s, g) => s + g[i], 0);
              return (
                <TableRow key={name} id={name}>
                  <TableCell>
                    <Picture sheet="genes" def={name}>
                      {xenotype}
                    </Picture>
                  </TableCell>
                  <TableCell>{pack}</TableCell>
                  <TableCell>
                    <FormattedMessage
                      id={`pages.database.genes.${inherited ? "germline" : "xenogenes"}`}
                    />
                  </TableCell>
                  <TableCell align="right">{sum(3)}</TableCell>
                  <TableCell align="right">{sign(sum(4))}</TableCell>
                  <TableCell align="right">{hunger(sum(4))}</TableCell>
                  <TableCell align="right">{sum(5) || "—"}</TableCell>
                  <TableCell>{intl.formatList(own.map((g) => g[1]))}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </DatabasePage>
  );
}
