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
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, type IntlShape, useIntl } from "react-intl";

import { DatabasePage } from "@/components/database/DatabasePage";
import { signed, value } from "@/lib/rimworld/format";

// The traits as the RimWorld generator writes them (`lib/rimworld/traits.json`),
// one row a degree, in the game's order. An effect is a kind and its fields,
// in the game's English labels.
export type Effect = (string | number)[];
// def, degree, label, pack, description, effects, conflicting traits,
// commonality.
export type Trait = [
  string,
  number,
  string,
  string,
  string,
  Effect[],
  string[],
  number,
];
export type TraitsData = { traits: Trait[] };

// "" is every value of a filter.
type Filter = { text: string; pack: string };
const ANY = "";
const DESCRIPTION_WIDTH = 320;
const EFFECTS_WIDTH = 240;

// One effect as its own message, as text (the filter searches it too).
function effectText(intl: IntlShape, effect: Effect): string {
  const [kind, ...f] = effect;
  const say = (key: string, values: Record<string, string | number> = {}) =>
    intl.formatMessage({ id: `pages.database.traits.effect.${key}` }, values);
  switch (kind) {
    case "stat":
      return say("stat", {
        label: f[0],
        value: value(intl, String(f[1]), Number(f[2]), String(f[3])),
      });
    case "skill":
      return say("skill", {
        label: f[0],
        value: intl.formatNumber(Number(f[1]), signed),
      });
    case "workOff":
    case "workNeed":
      return say(`${kind}.${f[0]}`);
    case "breakInspiration":
      return say("breakInspiration", {
        chance: intl.formatNumber(Number(f[0]), { style: "percent" }),
        label: f[1],
      });
    case "hunger":
    case "socialFight":
      return say(kind, { value: value(intl, "×", Number(f[0])) });
    case "value":
      return say("value", {
        value: intl.formatNumber(Number(f[0]), { ...signed, style: "percent" }),
      });
    case "disease":
      return say("disease", { days: Number(f[0]) });
    default:
      return say(String(kind), { label: f[0] });
  }
}

// A degree's anchor, for guides to link: the def alone for a trait of one
// degree, else the def and the degree.
function anchor(t: Trait, single: boolean) {
  return single ? t[0] : `${t[0]}_${t[1]}`;
}

// The database's traits: every degree of every trait, the degrees of one trait
// together from the highest down.
export function TraitsPage({ data }: { data: TraitsData }) {
  const intl = useIntl();
  const { control } = useForm<Filter>({
    defaultValues: { text: "", pack: ANY },
  });
  const filter = useWatch({ control }) as Filter;
  const defs = [...new Set(data.traits.map((t) => t[0]))];
  const degrees = new Map(
    defs.map((d) => [
      d,
      data.traits.filter((t) => t[0] === d).sort((a, b) => b[1] - a[1]),
    ]),
  );
  const ordered = defs.flatMap((d) => degrees.get(d) ?? []);
  const lines = (t: Trait) => t[5].map((e) => effectText(intl, e));
  const text = filter.text.trim().toLowerCase();
  const shown = ordered.filter(
    (t) =>
      (filter.pack === ANY || t[3] === filter.pack) &&
      (text === "" ||
        [t[2], t[4], ...lines(t)].some((s) => s.toLowerCase().includes(text))),
  );
  const packs = [...new Set(data.traits.map((t) => t[3]))];
  const label = (id: string) =>
    intl.formatMessage({ id: `pages.database.traits.filter.${id}` });
  return (
    <DatabasePage page="traits" crumb="archive.traits">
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
        <Controller
          name="pack"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              size="small"
              label={label("pack")}
              sx={{ minWidth: 180 }}
              slotProps={{
                inputLabel: { shrink: true },
                select: { displayEmpty: true },
              }}
            >
              <MenuItem value={ANY}>
                <FormattedMessage id="pages.database.traits.filter.any" />
              </MenuItem>
              {packs.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Stack>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {[
                "trait",
                "pack",
                "description",
                "effects",
                "conflicts",
                "commonality",
              ].map((h) => (
                <TableCell key={h}>
                  <FormattedMessage id={`pages.database.traits.head.${h}`} />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {shown.map((t) => {
              const id = anchor(t, (degrees.get(t[0])?.length ?? 0) === 1);
              return (
                <TableRow key={id} id={id}>
                  <TableCell>{t[2]}</TableCell>
                  <TableCell>{t[3]}</TableCell>
                  <TableCell sx={{ minWidth: DESCRIPTION_WIDTH }}>
                    {t[4]}
                  </TableCell>
                  <TableCell sx={{ minWidth: EFFECTS_WIDTH }}>
                    {lines(t).map((l, i) => (
                      <div key={i}>{l}</div>
                    ))}
                  </TableCell>
                  <TableCell>{intl.formatList(t[6])}</TableCell>
                  <TableCell align="right">{intl.formatNumber(t[7])}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </DatabasePage>
  );
}
