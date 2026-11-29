"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useParams, useSearchParams } from "next/navigation";
import { PageTrail } from "@seed-archive/ui/page-trail";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { Thing } from "@/components/database/Craft";
import type { RecipeData, RecipeRow } from "@/lib/rimworld/craft";

// The recipe book as the RimWorld generator writes it (`lib/rimworld/craft.ts`).

// How many recipes the table shows before the reader narrows the search.
const TABLE_ROWS = 60;

type Filter = {
  product: string | null;
  ingredient: string | null;
  bench: string | null;
};
const EMPTY: Filter = { product: null, ingredient: null, bench: null };

const ingredientIds = (row: RecipeRow) =>
  row[2].flatMap(([id]) => String(id).split("|"));

function matches(row: RecipeRow, filter: Filter) {
  return (
    (!filter.product || row[0] === filter.product) &&
    (!filter.ingredient || ingredientIds(row).includes(filter.ingredient)) &&
    (!filter.bench || row[4].includes(filter.bench))
  );
}

function Rows(props: {
  rows: RecipeRow[];
  data: RecipeData;
  onOpen: (id: string) => void;
}) {
  const intl = useIntl();
  const label = (id: string) => {
    const item = props.data.items[id];
    return item
      ? `${item.label}${item.pack === "Core" ? "" : ` (${item.pack})`}`
      : id;
  };
  const item = (id: string) => (
    <Link
      component="button"
      type="button"
      onClick={() => props.onOpen(id)}
      key={id}
    >
      {label(id)}
    </Link>
  );
  // A row's thing after its icon, as on every database page.
  const slot = (id: string, children: React.ReactNode) => (
    <Thing id={id} book={props.data}>
      {children}
    </Thing>
  );
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            {["product", "ingredients", "bench", "research", "work"].map(
              (head) => (
                <TableCell key={head}>
                  <FormattedMessage
                    id={`pages.database.recipes.head.${head}`}
                  />
                </TableCell>
              ),
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {props.rows.map((row, i) => (
            <TableRow key={`${row[0]}-${i}`}>
              <TableCell>
                {slot(
                  row[0],
                  <>
                    {row[1] === 1 ? null : `${row[1]} × `}
                    {item(row[0])}
                  </>,
                )}
              </TableCell>
              <TableCell>
                {row[2].map(([id, count], k) => (
                  <Thing
                    key={k}
                    id={String(id).split("|")[0]}
                    book={props.data}
                  >
                    {row[7]
                      ? intl.formatMessage(
                          { id: "pages.database.recipes.nutrition" },
                          { count: Number(count) },
                        )
                      : `${count} × `}
                    {String(id)
                      .split("|")
                      .map((one, j) => (
                        <span key={one}>
                          {j > 0
                            ? intl.formatMessage({
                                id: "pages.database.recipes.or",
                              })
                            : null}
                          {item(one)}
                        </span>
                      ))}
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
                    ...(row[5] ? [props.data.research[row[5]] ?? row[5]] : []),
                    ...(row[6]
                      ? [
                          intl.formatMessage(
                            { id: "pages.database.recipes.skill" },
                            {
                              skill: String(row[6][0]),
                              level: Number(row[6][1]),
                            },
                          ),
                        ]
                      : []),
                  ],
                  { type: "unit" },
                ) || "—"}
              </TableCell>
              <TableCell>{intl.formatNumber(row[3])}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// One item's card: how it is made and what it goes into.
function ItemCard(props: {
  id: string;
  data: RecipeData;
  onOpen: (id: string) => void;
  onClose: () => void;
}) {
  const made = props.data.rows.filter((r) => r[0] === props.id);
  const used = props.data.rows.filter((r) =>
    ingredientIds(r).includes(props.id),
  );
  return (
    <Dialog open onClose={props.onClose} maxWidth="lg" fullWidth>
      <DialogTitle>{props.data.items[props.id]?.label ?? props.id}</DialogTitle>
      <DialogContent>
        <Typography variant="h6" gutterBottom>
          <FormattedMessage id="pages.database.recipes.madeFrom" />
        </Typography>
        {made.length ? (
          <Rows rows={made} data={props.data} onOpen={props.onOpen} />
        ) : (
          <Typography>—</Typography>
        )}
        <Typography variant="h6" sx={{ mt: 3 }} gutterBottom>
          <FormattedMessage id="pages.database.recipes.usedIn" />
        </Typography>
        {used.length ? (
          <Rows
            rows={used.slice(0, TABLE_ROWS)}
            data={props.data}
            onOpen={props.onOpen}
          />
        ) : (
          <Typography>—</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={props.onClose}>
          <FormattedMessage id="pages.database.recipes.close" />
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// The database's recipe book, the No Man's Sky site's way: find a recipe by
// what it makes, by what it takes, or by its bench; every item opens its card.
export function RecipeBook({ data }: { data: RecipeData }) {
  const { lang } = useParams<{ lang: string }>();
  const intl = useIntl();
  // `?product=thing:<def>`: opened from a catalogue on that thing's recipe.
  const asked = useSearchParams().get("product");
  const { control, reset } = useForm<Filter>({
    defaultValues: {
      ...EMPTY,
      product: asked && data.items[asked] ? asked : null,
    },
  });
  const filter = useWatch({ control }) as Filter;
  const [open, setOpen] = useState<string | null>(null);
  const label = (id: string) => data.items[id]?.label ?? id;
  const sorted = (ids: string[]) =>
    [...new Set(ids)].sort((a, b) => label(a).localeCompare(label(b)));
  const products = sorted(data.rows.map((r) => r[0]));
  const ingredients = sorted(data.rows.flatMap(ingredientIds));
  const benches = sorted(
    data.rows.flatMap((r) => r[4].map((b) => `thing:${b}`)),
  );
  const shown = data.rows.filter((r) =>
    matches(r, {
      ...filter,
      bench: filter.bench?.replace(/^thing:/, "") ?? null,
    }),
  );
  const field = (name: keyof Filter, options: string[]) => (
    <Controller
      name={name}
      control={control}
      render={({ field: f }) => (
        <Autocomplete
          sx={{ minWidth: 240, flex: 1 }}
          options={options}
          getOptionLabel={label}
          value={f.value}
          onChange={(_, value) => f.onChange(value)}
          renderInput={(params) => (
            <TextField
              {...params}
              label={intl.formatMessage({
                id: `pages.database.recipes.find.${name}`,
              })}
            />
          )}
        />
      )}
    />
  );
  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <PageTrail
          lang={lang}
          steps={[
            { name: <FormattedMessage id="archive.home" />, href: "/" },
            {
              name: <FormattedMessage id="archive.database" />,
              href: "/database",
            },
            { name: <FormattedMessage id="archive.recipes" /> },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          <FormattedMessage id="pages.database.recipes.title" />
        </Typography>
        <Typography gutterBottom>
          <FormattedMessage id="pages.database.recipes.lead" />
        </Typography>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ my: 3 }}
        >
          {field("product", products)}
          {field("ingredient", ingredients)}
          {field("bench", benches)}
          <Button onClick={() => reset(EMPTY)}>
            <FormattedMessage id="pages.database.recipes.clear" />
          </Button>
        </Stack>
        <Typography gutterBottom>
          <FormattedMessage
            id="pages.database.recipes.count"
            values={{
              shown: Math.min(shown.length, TABLE_ROWS),
              total: shown.length,
            }}
          />
        </Typography>
        <Rows rows={shown.slice(0, TABLE_ROWS)} data={data} onOpen={setOpen} />
        {open ? (
          <ItemCard
            id={open}
            data={data}
            onOpen={setOpen}
            onClose={() => setOpen(null)}
          />
        ) : null}
      </Container>
      <ArchiveFooter />
    </>
  );
}
