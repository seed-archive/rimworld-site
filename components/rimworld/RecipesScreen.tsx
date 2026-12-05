"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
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
import {
  CraftingProvider,
  RecipeTree,
  type Sheet,
  useCrafting,
} from "@seed-archive/ui/crafting";
import { OneOf } from "@seed-archive/ui/one-of";
import { PageTrail } from "@seed-archive/ui/page-trail";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { type CraftScope, Thing } from "@/components/database/Craft";
import { StyledGroupTable } from "@/components/database/styled";
import Link from "@/components/LocaleLink";
import {
  addressOf,
  cleared,
  craftingBook,
  formOf,
  RECIPE_SHEET,
  recipeHref,
  type RecipeData,
  type RecipeForm,
  type RecipePage,
  type RecipeRow,
  wantOf,
  withStation,
} from "@/lib/rimworld/recipe-book";
import { BASE_PATH } from "@/lib/site";

// Tools → Recipes, one page (the portal's docs/crafting.md → The recipe
// tool): pick a station, then what you want to make, and see its recipes as
// Item | Ingredients, one ingredient a line; the recipe's other stations,
// research, skill, work, quality and DLC stand as notes under the item. The
// address `?station=<station's name>&want=<def>` follows the form.

// The work a bill shows (`GenText.ToStringWorkAmount` in the game: the
// recipe's work amount over 60, rounded up).
const WORK_SHOWN_PER = 60;

// The pack of the base game, which gets no DLC tag.
const BASE_PACK = "Core";

// Where "makes a quality item" leads: the guide to crafting quality.
const QUALITY_GUIDE = "/guides/colonists/crafting";

// A butchering bill is the row's product itself; what it yields comes by
// the body (`pages.tools.recipes.yields.<def>`).
const isButchery = (product: string) => product.startsWith("recipe:");

// A number as the page writes an amount.
const amountOf = (n: number) => String(n);

// A thing's name, opening its card.
function Named({ id, data }: { id: string; data: RecipeData }) {
  const { open } = useCrafting();
  return (
    <MuiLink component="button" type="button" onClick={() => open(id)}>
      {data.items[id]?.label ?? id}
    </MuiLink>
  );
}

// One ingredient a line: its icon, its amount, its name. An ingredient that
// can be any of several things (any meat, any vegetables, the material the
// player chooses: "Any metallic") is the shared "one of" block (the portal's
// docs/crafting.md); a cooking ingredient counts nutrition. Every amount,
// nutrition too, stands on the tile's badge.
function Ingredients({ row, scope }: { row: RecipeRow; scope: CraftScope }) {
  const { data, intl } = scope;
  return row[2].map(([id, count]) => {
    const ids = String(id).split("|");
    const amount = amountOf(Number(count));
    const nameOf = (one: string) =>
      one.startsWith("stuff:") ? (
        intl.formatMessage(
          { id: "pages.tools.recipes.anyStuff" },
          { stuff: data.items[one]?.label ?? one },
        )
      ) : (
        <Named id={one} data={data} />
      );
    const choices = ids.length > 1 || ids[0].startsWith("stuff:");
    const sprite = data.sprite;
    if (choices && sprite) {
      return (
        <Stack key={String(id)} sx={{ my: 0.5 }}>
          {row[7] ? (
            <Typography variant="caption" color="text.secondary">
              <FormattedMessage id="pages.tools.recipes.inNutrition" />
            </Typography>
          ) : null}
          <OneOf
            choices={ids.map((one) => ({
              tile: data.icons?.[one],
              sprite,
              basePath: BASE_PATH,
              amount,
              name: nameOf(one),
            }))}
          />
        </Stack>
      );
    }
    return (
      <Thing key={String(id)} scope={scope} id={ids[0]} amount={amount}>
        {row[7] ? (
          <FormattedMessage
            id="pages.tools.recipes.nutrition"
            values={{ names: nameOf(ids[0]) }}
          />
        ) : (
          nameOf(ids[0])
        )}
      </Thing>
    );
  });
}

// A thing's card (the portal's docs/crafting.md): the shared recipe tree, and
// a link to its recipe when one makes it.
function ItemCard(props: {
  id: string;
  data: RecipeData;
  onClose: () => void;
}) {
  const { data } = props;
  const made = data.rows.find((r) => r[0] === props.id);
  return (
    <Dialog open onClose={props.onClose} maxWidth="lg" fullWidth>
      <DialogTitle>{data.items[props.id]?.label ?? props.id}</DialogTitle>
      <DialogContent>
        <RecipeTree item={props.id} />
      </DialogContent>
      <DialogActions>
        {made ? (
          <Button
            component={Link}
            href={recipeHref(made, data.items)}
            onClick={props.onClose}
          >
            <FormattedMessage
              id="pages.tools.recipes.open"
              values={{
                station: data.items[`thing:${made[4][0]}`]?.label ?? made[4][0],
              }}
            />
          </Button>
        ) : null}
        <Button onClick={props.onClose}>
          <FormattedMessage id="archive.crafting.close" />
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// What a recipe needs and gives besides its ingredients, under its item, a
// note a line: what a butchering yields, its other stations, its research,
// its skill and minimum level, its work as the game shows it, its quality,
// its DLC.
function Notes(props: { row: RecipeRow; station: string; scope: CraftScope }) {
  const { row, station } = props;
  const { data, intl } = props.scope;
  const label = (def: string) => data.items[`thing:${def}`]?.label ?? def;
  const elsewhere = row[4].filter((b) => b !== station);
  const skill = row[6]
    ? intl.formatMessage({
        id: `pages.tools.recipes.skillName.${String(row[6][0])}`,
      })
    : null;
  const notes = [
    isButchery(row[0])
      ? intl.formatMessage({
          id: `pages.tools.recipes.yields.${wantOf(row[0])}`,
        })
      : null,
    elsewhere.length
      ? intl.formatMessage(
          { id: "pages.tools.recipes.alsoAt" },
          {
            stations: intl.formatList(elsewhere.map(label), {
              type: "disjunction",
            }),
          },
        )
      : null,
    row[5]
      ? intl.formatMessage(
          { id: "pages.tools.recipes.research" },
          { research: data.research[row[5]] ?? row[5] },
        )
      : null,
    row[6] && Number(row[6][1]) > 0
      ? intl.formatMessage(
          { id: "pages.tools.recipes.skill" },
          { skill, level: Number(row[6][1]) },
        )
      : skill,
    intl.formatMessage(
      { id: "pages.tools.recipes.work" },
      { work: intl.formatNumber(Math.ceil(row[3] / WORK_SHOWN_PER)) },
    ),
  ].filter((note) => note !== null);
  return (
    <Typography variant="caption" color="text.secondary" component="div">
      {notes.map((note) => (
        <div key={note}>{note}</div>
      ))}
      {data.items[row[0]]?.quality ? (
        <div>
          <FormattedMessage
            id="pages.tools.recipes.quality"
            values={{
              link: (chunks) => <Link href={QUALITY_GUIDE}>{chunks}</Link>,
            }}
          />
        </div>
      ) : null}
      {row[8] !== BASE_PACK ? (
        <Chip
          size="small"
          variant="outlined"
          sx={{ mt: 0.5 }}
          label={intl.formatMessage({
            id: `pages.database.craft.pack.${row[8]}`,
          })}
        />
      ) : null}
    </Typography>
  );
}

export function RecipesScreen(props: {
  page: RecipePage;
  stations: string[];
  data: RecipeData;
}) {
  const { page, stations, data } = props;
  const { lang } = useParams<{ lang: string }>();
  const intl = useIntl();
  const scope = useMemo(() => ({ data, intl }), [data, intl]);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const label = (id: string) => data.items[id]?.label ?? id;
  const asked = useMemo(
    () => formOf(data, stations, params.get("station"), params.get("want")),
    [data, stations, params],
  );
  const book = useMemo(() => craftingBook(data), [data]);
  const sheets = useMemo(() => {
    const out: Record<string, Sheet> = {};
    if (data.sprite) {
      out[RECIPE_SHEET] = data.sprite;
    }
    return out;
  }, [data]);
  // The thing whose card is open; a click in the tree opens another.
  const [open, setOpen] = useState<string | null>(null);
  const { control, getValues, reset } = useForm<RecipeForm>({
    defaultValues: asked,
  });
  const station = useWatch({ control, name: "station" });
  const want = useWatch({ control, name: "want" });
  const atStation = data.rows
    .filter((r) => r[4].includes(station))
    .sort((a, b) => label(a[0]).localeCompare(label(b[0])));
  // What the station makes, each item once, by its key in the address.
  const items = [...new Set(atStation.map((r) => wantOf(r[0])))];
  const productOf = (key: string) =>
    atStation.find((r) => wantOf(r[0]) === key)![0];
  const rows = want
    ? atStation.filter((r) => wantOf(r[0]) === want)
    : atStation;

  // A link to another station or item of this page (an item's card) moves
  // the form there.
  useEffect(() => {
    const now = getValues();
    if (asked.station !== now.station || asked.want !== now.want) {
      reset(asked);
    }
  }, [asked, getValues, reset]);

  // Every change of the form rewrites the address.
  useEffect(() => {
    const next = addressOf({ station, want }, data.items);
    if (next.toString() !== params.toString()) {
      router.replace(`${pathname}?${next}`, { scroll: false });
    }
  }, [station, want, data.items, params, pathname, router]);

  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <PageTrail
          lang={lang}
          steps={[
            { name: <FormattedMessage id="archive.home" />, href: "/" },
            { name: <FormattedMessage id="archive.tools" />, href: "/tools" },
            {
              name: <FormattedMessage id="archive.group.recipes" />,
              href: "/tools/recipes",
            },
            { name: <FormattedMessage id={`archive.recipePage.${page}`} /> },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          <FormattedMessage id={`pages.tools.recipes.${page}.title`} />
        </Typography>
        <Typography gutterBottom>
          <FormattedMessage id={`pages.tools.recipes.${page}.lead`} />
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ my: 3, alignItems: { sm: "center" } }}
        >
          <Controller
            name="station"
            control={control}
            render={({ field }) => (
              <Autocomplete
                sx={{ flex: 1, maxWidth: { sm: 360 } }}
                options={stations}
                getOptionLabel={(def) => label(`thing:${def}`)}
                disableClearable
                value={field.value}
                onChange={(_, value) =>
                  reset(withStation(data.rows, getValues(), value))
                }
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
          <Controller
            name="want"
            control={control}
            render={({ field }) => (
              <Autocomplete
                sx={{ flex: 1, maxWidth: { sm: 360 } }}
                options={items}
                getOptionLabel={(key) => label(productOf(key))}
                value={field.value}
                onChange={(_, value) => field.onChange(value)}
                renderInput={(input) => (
                  <TextField
                    {...input}
                    label={intl.formatMessage({
                      id: "pages.tools.recipes.want",
                    })}
                  />
                )}
              />
            )}
          />
          <Button
            variant="outlined"
            disabled={!want}
            onClick={() => reset(cleared(getValues()))}
          >
            <FormattedMessage id="pages.tools.recipes.clear" />
          </Button>
        </Stack>
        <CraftingProvider
          book={book}
          sheets={sheets}
          basePath={BASE_PATH}
          onOpen={setOpen}
        >
          <TableContainer>
            <StyledGroupTable size="small">
              <TableHead>
                <TableRow>
                  {["item", "ingredients"].map((head) => (
                    <TableCell key={head}>
                      <FormattedMessage
                        id={`pages.tools.recipes.head.${head}`}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={data.rows.indexOf(row)}>
                    <TableCell>
                      <Thing
                        scope={scope}
                        id={row[0]}
                        amount={row[1] === 1 ? undefined : amountOf(row[1])}
                      >
                        <Named id={row[0]} data={data} />
                      </Thing>
                      <Notes row={row} station={station} scope={scope} />
                    </TableCell>
                    <TableCell>
                      <Ingredients row={row} scope={scope} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </StyledGroupTable>
          </TableContainer>
          {open ? (
            <ItemCard id={open} data={data} onClose={() => setOpen(null)} />
          ) : null}
        </CraftingProvider>
      </Container>
      <ArchiveFooter />
    </>
  );
}
