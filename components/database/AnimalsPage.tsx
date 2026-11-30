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
import { Picture } from "@/components/database/Picture";
import { value } from "@/lib/rimworld/format";

// The animals as the RimWorld generator writes them
// (`lib/rimworld/animals.json`): every race a colony can tame, in the game's
// English labels, each keyed by the game's def.
type Named = { def: string; label: string };
// What an animal yields while it lives: milk, wool or eggs, the amount (a
// range for eggs) every `days`.
type Product = Named & {
  kind: string;
  min: number;
  max: number;
  days: number;
  femaleOnly: boolean;
};
export type Animal = Named & {
  pack: string;
  body: number;
  speed: number;
  value: number | null;
  filth: number;
  wildness: number;
  handling: number;
  trainability: string;
  trainables: Named[];
  packAnimal: boolean;
  capacity: number | null;
  riding: number | null;
  products: Product[];
  diet: string[];
  // A grown one butchered on Strive to survive.
  meat: number;
  leather: number;
  leatherLabel: string | null;
  // Days of a pregnancy and the young it gives; null for an egg layer.
  gestation: number | null;
  litter: [number, number] | null;
  adultDays: number;
  // Life expectancy in years; the comfortable range in °C.
  life: number;
  comfy: [number, number];
};
export type AnimalsData = { animals: Animal[] };

// The uses an animal is kept for, in the page's order; an animal stands under
// the first that fits it (our own choice): carrying a caravan or a rider,
// hauling, yielding milk, wool or eggs, fighting.
enum Use {
  pack = "pack",
  haul = "haul",
  production = "production",
  combat = "combat",
  other = "other",
}
// The trainables the uses read (the game's `TrainableDef` names).
const HAUL = "Haul";
const ATTACK = "Release";

function keptFor(a: Animal): Use {
  const learns = (def: string) => a.trainables.some((t) => t.def === def);
  if (a.packAnimal || a.riding !== null) {
    return Use.pack;
  }
  if (learns(HAUL)) {
    return Use.haul;
  }
  if (a.products.length > 0) {
    return Use.production;
  }
  return learns(ATTACK) ? Use.combat : Use.other;
}

// "" is every value of a filter.
type Filter = { text: string; pack: string };
const ANY = "";
const HEADS = [
  "animal",
  "pack",
  "body",
  "speed",
  "value",
  "wildness",
  "handling",
  "trainability",
  "trainables",
  "caravan",
  "products",
  "diet",
  "butchered",
  "breeding",
  "life",
  "comfy",
  "filth",
] as const;

// One product as its line.
function productText(intl: IntlShape, p: Product): string {
  const amount =
    p.min === p.max
      ? intl.formatNumber(p.min)
      : intl.formatMessage(
          { id: "pages.database.animals.range" },
          { low: p.min, high: p.max },
        );
  return intl.formatMessage(
    {
      id: p.femaleOnly
        ? "pages.database.animals.productFemale"
        : "pages.database.animals.product",
    },
    { amount, label: p.label, days: p.days },
  );
}

// The database's animals: every race a colony can tame, in groups by what it
// is kept for, by name within a group; each row's id is the def.
export function AnimalsPage({ data }: { data: AnimalsData }) {
  const intl = useIntl();
  const { control } = useForm<Filter>({
    defaultValues: { text: "", pack: ANY },
  });
  const filter = useWatch({ control }) as Filter;
  const text = filter.text.trim().toLowerCase();
  const shown = data.animals
    .filter(
      (a) =>
        (filter.pack === ANY || a.pack === filter.pack) &&
        (text === "" || a.label.toLowerCase().includes(text)),
    )
    .sort((a, b) => a.label.localeCompare(b.label));
  const packs = [...new Set(data.animals.map((a) => a.pack))];
  const label = (id: string) =>
    intl.formatMessage({ id: `pages.database.animals.filter.${id}` });
  const caravan = (a: Animal) =>
    [
      a.capacity === null
        ? null
        : intl.formatMessage(
            { id: "pages.database.animals.capacity" },
            {
              mass: intl.formatNumber(a.capacity, {
                style: "unit",
                unit: "kilogram",
              }),
            },
          ),
      a.riding === null
        ? null
        : intl.formatMessage(
            { id: "pages.database.animals.riding" },
            { factor: value(intl, "×", a.riding) },
          ),
    ].filter((l) => l !== null);
  return (
    <DatabasePage page="animals" crumb="archive.db.animals">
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
                <FormattedMessage id="pages.database.animals.filter.any" />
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
      {Object.values(Use).map((use) => {
        const animals = shown.filter((a) => keptFor(a) === use);
        if (animals.length === 0) {
          return null;
        }
        return (
          <section key={use}>
            <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
              <FormattedMessage id={`pages.database.animals.use.${use}`} />
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {HEADS.map((h) => (
                      <TableCell key={h}>
                        <FormattedMessage
                          id={`pages.database.animals.head.${h}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {animals.map((a) => (
                    <TableRow key={a.def} id={a.def}>
                      <TableCell>
                        <Picture sheet="animals" def={a.def}>
                          {a.label}
                        </Picture>
                      </TableCell>
                      <TableCell>{a.pack}</TableCell>
                      <TableCell align="right">
                        {intl.formatNumber(a.body)}
                      </TableCell>
                      <TableCell align="right">
                        <FormattedMessage
                          id="pages.database.animals.speed"
                          values={{ speed: a.speed }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        {a.value === null ? "" : intl.formatNumber(a.value)}
                      </TableCell>
                      <TableCell align="right">
                        {intl.formatNumber(a.wildness, { style: "percent" })}
                      </TableCell>
                      <TableCell align="right">
                        {intl.formatNumber(a.handling)}
                      </TableCell>
                      <TableCell>{a.trainability}</TableCell>
                      <TableCell>
                        {intl.formatList(a.trainables.map((t) => t.label))}
                      </TableCell>
                      <TableCell>
                        {caravan(a).map((l) => (
                          <div key={l}>{l}</div>
                        ))}
                      </TableCell>
                      <TableCell>
                        {a.products.map((p) => (
                          <div key={p.def}>{productText(intl, p)}</div>
                        ))}
                      </TableCell>
                      <TableCell>
                        {intl.formatList(
                          a.diet.map((d) =>
                            intl.formatMessage({
                              id: `pages.database.animals.diet.${d}`,
                            }),
                          ),
                        )}
                      </TableCell>
                      <TableCell>
                        <FormattedMessage
                          id="pages.database.animals.meat"
                          values={{ amount: a.meat }}
                        />
                        {a.leatherLabel !== null && a.leather > 0 && (
                          <div>
                            <FormattedMessage
                              id="pages.database.animals.leather"
                              values={{
                                amount: a.leather,
                                label: a.leatherLabel,
                              }}
                            />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {a.gestation !== null && a.litter !== null && (
                          <FormattedMessage
                            id={
                              a.litter[1] === 1
                                ? "pages.database.animals.gestationOne"
                                : "pages.database.animals.gestation"
                            }
                            values={{
                              days: a.gestation,
                              low: a.litter[0],
                              high: a.litter[1],
                            }}
                          />
                        )}
                        <div>
                          <FormattedMessage
                            id="pages.database.animals.adult"
                            values={{ days: Math.round(a.adultDays) }}
                          />
                        </div>
                      </TableCell>
                      <TableCell align="right">
                        <FormattedMessage
                          id="pages.database.animals.life"
                          values={{ years: a.life }}
                        />
                      </TableCell>
                      <TableCell>
                        <FormattedMessage
                          id="pages.database.animals.comfy"
                          values={{ low: a.comfy[0], high: a.comfy[1] }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        {intl.formatNumber(a.filth)}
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
