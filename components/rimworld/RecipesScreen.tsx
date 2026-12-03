"use client";

import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import Autocomplete from "@mui/material/Autocomplete";
import Container from "@mui/material/Container";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { PageTrail } from "@seed-archive/ui/page-trail";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { CraftingScope, Thing, usePageData } from "@/components/database/Craft";
import Link from "@/components/LocaleLink";
import {
  recipeHref,
  type RecipeData,
  type RecipeRow,
  stationsOf,
} from "@/lib/rimworld/craft";

// Tools → Recipes (the portal's docs/crafting.md): pick a station, see what it
// makes as Result | Ingredients, one ingredient a line; the recipe's other
// stations, needs and work stand as notes under the result. The address
// `?station=<def>&want=<thing:def>` opens a station with an item picked.

type Form = { station: string };

// A recipe's row id on the page, for `want` to scroll to.
const rowId = (product: string) => product.replace(/^thing:/, "");

function Ingredients({ row }: { row: RecipeRow }) {
  const intl = useIntl();
  return row[2].map(([id, count], k) => (
    <Thing key={k} id={String(id).split("|")[0]}>
      {row[7]
        ? intl.formatMessage(
            { id: "pages.tools.recipes.nutrition" },
            { count: Number(count) },
          )
        : `${count} × `}
      {intl.formatList(
        String(id)
          .split("|")
          .map((one) => <Named key={one} id={one} />),
        { type: "disjunction" },
      )}
    </Thing>
  ));
}

// A thing's name, a link to its own recipe when a recipe makes it.
function Named({ id }: { id: string }) {
  const data = usePageData();
  const made = data.rows.find((r) => r[0] === id);
  const name = data.items[id]?.label ?? id;
  return made ? <Link href={recipeHref(made)}>{name}</Link> : <>{name}</>;
}

// What a recipe needs besides its ingredients, under its result.
function Notes({ row, station }: { row: RecipeRow; station: string }) {
  const intl = useIntl();
  const data = usePageData();
  const label = (def: string) => data.items[`thing:${def}`]?.label ?? def;
  const elsewhere = row[4].filter((b) => b !== station);
  const notes = [
    ...(elsewhere.length
      ? [
          intl.formatMessage(
            { id: "pages.tools.recipes.alsoAt" },
            {
              stations: intl.formatList(elsewhere.map(label), {
                type: "disjunction",
              }),
            },
          ),
        ]
      : []),
    ...(row[5] ? [data.research[row[5]] ?? row[5]] : []),
    ...(row[6]
      ? [
          intl.formatMessage(
            { id: "pages.tools.recipes.skill" },
            { skill: String(row[6][0]), level: Number(row[6][1]) },
          ),
        ]
      : []),
    intl.formatMessage(
      { id: "pages.tools.recipes.work" },
      { work: intl.formatNumber(row[3]) },
    ),
  ];
  return (
    <Typography variant="caption" color="text.secondary" component="div">
      {intl.formatList(notes, { type: "unit" })}
    </Typography>
  );
}

export function RecipesScreen({ data }: { data: RecipeData }) {
  const { lang } = useParams<{ lang: string }>();
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const label = (def: string) => data.items[`thing:${def}`]?.label ?? def;
  const stations = stationsOf(data.rows).sort((a, b) =>
    label(a).localeCompare(label(b)),
  );
  const asked = params.get("station");
  const want = params.get("want");
  const { control } = useForm<Form>({
    defaultValues: {
      station: asked && stations.includes(asked) ? asked : stations[0],
    },
  });
  const { station } = useWatch({ control }) as Form;
  const rows = data.rows
    .filter((r) => r[4].includes(station))
    .sort((a, b) =>
      (data.items[a[0]]?.label ?? a[0]).localeCompare(
        data.items[b[0]]?.label ?? b[0],
      ),
    );

  useEffect(() => {
    if (station !== asked) {
      router.replace(`${pathname}?${new URLSearchParams({ station })}`, {
        scroll: false,
      });
    }
  }, [station, asked, pathname, router]);

  useEffect(() => {
    if (want) {
      document.getElementById(rowId(want))?.scrollIntoView({ block: "center" });
    }
  }, [want, station]);

  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <PageTrail
          lang={lang}
          steps={[
            { name: <FormattedMessage id="archive.home" />, href: "/" },
            { name: <FormattedMessage id="archive.tools" />, href: "/tools" },
            { name: <FormattedMessage id="archive.recipes" /> },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          <FormattedMessage id="pages.tools.recipes.title" />
        </Typography>
        <Typography gutterBottom>
          <FormattedMessage id="pages.tools.recipes.lead" />
        </Typography>
        <Controller
          name="station"
          control={control}
          render={({ field }) => (
            <Autocomplete
              sx={{ my: 3, maxWidth: 420 }}
              options={stations}
              getOptionLabel={label}
              disableClearable
              value={field.value}
              onChange={(_, value) => field.onChange(value)}
              renderInput={(input) => (
                <TextField
                  {...input}
                  label={intl.formatMessage({
                    id: "pages.tools.recipes.station",
                  })}
                />
              )}
            />
          )}
        />
        <CraftingScope data={data}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {["result", "ingredients"].map((head) => (
                    <TableCell key={head}>
                      <FormattedMessage
                        id={`pages.tools.recipes.head.${head}`}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow
                    key={`${row[0]}-${i}`}
                    id={rowId(row[0])}
                    selected={row[0] === want}
                  >
                    <TableCell>
                      <Thing id={row[0]} count={row[1]} />
                      <Notes row={row} station={station} />
                    </TableCell>
                    <TableCell>
                      <Ingredients row={row} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CraftingScope>
      </Container>
      <ArchiveFooter />
    </>
  );
}
