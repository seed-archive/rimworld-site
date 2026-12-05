"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, type IntlShape, useIntl } from "react-intl";
import { useQuery } from "@tanstack/react-query";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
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
  type Book,
  CraftingProvider,
  type Item,
  ItemCard,
  madeBy,
  type Recipe,
} from "@seed-archive/ui/crafting";
import { OneOf } from "@seed-archive/ui/one-of";
import { PageTrail } from "@seed-archive/ui/page-trail";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { StyledGroupTable } from "@/components/database/styled";
import Link from "@/components/LocaleLink";
import {
  pageOfStation,
  RECIPE_SHEET,
  type RecipeForm,
  type RecipePage,
  slugOf,
  type StationEntry,
  stationOf,
  wantOf,
} from "@/lib/rimworld/recipe-book";
import { itemQuery, stationQuery } from "@/lib/rimworld/recipe-queries";
import { BASE_PATH } from "@/lib/site";

// Tools → Recipes, one page (the portal's docs/crafting.md → The recipe
// tool): pick a station, then what you want to make, and see its recipes as
// Item | Ingredients, one ingredient a line; the recipe's other stations,
// research, skill, work, quality and DLC stand as notes under the item. The
// address `?station=<station's name>&want=<def>` follows the form.
//
// The page holds one station's slice of the book at a time (the portal's
// docs/crafting.md → The data): the server renders the default station's, and
// another station's comes from its static endpoint through TanStack Query. An
// item's card loads its own slice the same way.

// The work a bill shows (`GenText.ToStringWorkAmount` in the game: the
// recipe's work amount over 60, rounded up).
const WORK_SHOWN_PER = 60;

// The pack of the base game, which gets no DLC tag.
const BASE_PACK = "Core";

// Where "makes a quality item" leads: the guide to crafting quality.
const QUALITY_GUIDE = "/guides/colonists/crafting";

// A butchering bill is the recipe's product itself; what it yields comes by
// the body (`pages.tools.recipes.yields.<def>`).
const isButchery = (product: string) => product.startsWith("recipe:");

// A number as the page writes an amount.
const amountOf = (n: number | null) => String(n ?? 0);

// A slice of the book, its formatter and the card's opener: what the table's
// parts draw from.
type Scope = { book: Book; intl: IntlShape; onOpen: (id: string) => void };

const nameIn = (book: Book, id: string) => book.items[id]?.name ?? id;

// A thing after its icon, framed as an inventory slot, when it has one; the
// name alone when it has none. `amount` stands on the tile's badge.
function Thing(props: {
  book: Book;
  id: string;
  amount?: string;
  children: ReactNode;
}) {
  const icon = props.book.items[props.id]?.icon;
  const sprite = icon ? props.book.sheets?.[icon.sheet] : undefined;
  if (!icon || !sprite) {
    return (
      <span>
        {props.amount ? `${props.amount} × ` : null}
        {props.children}
      </span>
    );
  }
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", my: 0.5 }}>
      <SlotTile
        tile={icon.tile}
        sprite={sprite}
        basePath={BASE_PATH}
        amount={props.amount}
      />
      <span>{props.children}</span>
    </Stack>
  );
}

// A thing's name, opening its card.
function Named({ id, scope }: { id: string; scope: Scope }) {
  return (
    <MuiLink component="button" type="button" onClick={() => scope.onOpen(id)}>
      {nameIn(scope.book, id)}
    </MuiLink>
  );
}

// One ingredient a line: its icon, its amount, its name. An ingredient that
// can be any of several things (any meat, any vegetables, the material the
// player chooses: "Any metallic") is the shared "one of" block (the portal's
// docs/crafting.md); a cooking ingredient counts nutrition. Every amount,
// nutrition too, stands on the tile's badge.
function Ingredients({ recipe, scope }: { recipe: Recipe; scope: Scope }) {
  const { book, intl } = scope;
  return recipe.in.map((ingredient, k) => {
    const ids = ingredient.any.map((option) => option.item);
    const first = ingredient.any[0];
    const amount = amountOf(first.n);
    const nutrition = first.unit === "nutrition";
    const nameOf = (one: string) =>
      one.startsWith("stuff:") ? (
        intl.formatMessage(
          { id: "pages.tools.recipes.anyStuff" },
          { stuff: nameIn(book, one) },
        )
      ) : (
        <Named id={one} scope={scope} />
      );
    const choices = ids.length > 1 || ids[0].startsWith("stuff:");
    const sprite = book.sheets?.[RECIPE_SHEET];
    if (choices && sprite) {
      return (
        <Stack key={k} sx={{ my: 0.5 }}>
          {nutrition ? (
            <Typography variant="caption" color="text.secondary">
              <FormattedMessage id="pages.tools.recipes.inNutrition" />
            </Typography>
          ) : null}
          <OneOf
            choices={ids.map((one) => ({
              tile: book.items[one]?.icon?.tile,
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
      <Thing key={k} book={book} id={ids[0]} amount={amount}>
        {nutrition ? (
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

// What a recipe needs and gives besides its ingredients, under its item, a
// note a line: what a butchering yields, its other stations, its research,
// its skill and minimum level, its work as the game shows it, its quality,
// its DLC (the recipe's and the item's `facts`, the book's server module).
// What a butchering bill yields, by its body; null for any other recipe.
const yieldNote = (recipe: Recipe, intl: IntlShape) => {
  const product = recipe.out[0].item;
  return isButchery(product)
    ? intl.formatMessage({
        id: `pages.tools.recipes.yields.${wantOf(product)}`,
      })
    : null;
};

// A recipe's work skill by its name (the recipe's `workSkill` fact), or null.
const skillOf = (recipe: Recipe, intl: IntlShape) => {
  const workSkill = recipe.facts?.workSkill;
  return typeof workSkill === "string"
    ? intl.formatMessage({ id: `pages.tools.recipes.skillName.${workSkill}` })
    : null;
};

// "Makes a quality item", linking the crafting guide, for a thing made with a
// quality (the item's `quality` fact).
function QualityNote({ item }: { item: Item | undefined }) {
  return item?.facts?.quality ? (
    <div>
      <FormattedMessage
        id="pages.tools.recipes.quality"
        values={{
          link: (chunks) => <Link href={QUALITY_GUIDE}>{chunks}</Link>,
        }}
      />
    </div>
  ) : null;
}

// A DLC tag for a pack outside the base game (a `pack` fact).
function PackTag({ pack, intl }: { pack: unknown; intl: IntlShape }) {
  return typeof pack === "string" && pack !== BASE_PACK ? (
    <Chip
      size="small"
      variant="outlined"
      sx={{ mt: 0.5 }}
      label={intl.formatMessage({ id: `pages.database.craft.pack.${pack}` })}
    />
  ) : null;
}

function Notes(props: { recipe: Recipe; station: string; scope: Scope }) {
  const { recipe, station } = props;
  const { book, intl } = props.scope;
  const product = recipe.out[0].item;
  const elsewhere = recipe.at.filter((at) => at !== station);
  const research = recipe.unlock?.[0];
  const skill = skillOf(recipe, intl);
  const notes = [
    yieldNote(recipe, intl),
    elsewhere.length
      ? intl.formatMessage(
          { id: "pages.tools.recipes.alsoAt" },
          {
            stations: intl.formatList(
              elsewhere.map((at) => nameIn(book, at)),
              { type: "disjunction" },
            ),
          },
        )
      : null,
    research
      ? intl.formatMessage(
          { id: "pages.tools.recipes.research" },
          { research: nameIn(book, research) },
        )
      : null,
    recipe.skill
      ? intl.formatMessage(
          { id: "pages.tools.recipes.skill" },
          { skill, level: recipe.skill.level },
        )
      : skill,
    intl.formatMessage(
      { id: "pages.tools.recipes.work" },
      {
        work: intl.formatNumber(Math.ceil((recipe.work ?? 0) / WORK_SHOWN_PER)),
      },
    ),
  ].filter((note) => note !== null);
  return (
    <Typography variant="caption" color="text.secondary" component="div">
      {notes.map((note) => (
        <div key={note}>{note}</div>
      ))}
      <QualityNote item={book.items[product]} />
      <PackTag pack={recipe.facts?.pack} intl={intl} />
    </Typography>
  );
}

// A thing's card: the shared `ItemCard` of `@seed-archive/ui/crafting` (the
// portal's docs/crafting.md → The item card) over its own slice, loaded when
// the card opens. The site adds the item's DLC and quality (`facts`), a
// recipe's butchering yield and work skill without a minimum level
// (`recipeNote`), and a link to its first maker's station (`actions.makers`).
// The card reads the page's `CraftingProvider` for the tiles.
function Card(props: {
  id: string;
  lang: string;
  book: Book;
  onOpen: (id: string) => void;
  onClose: () => void;
}) {
  const intl = useIntl();
  const query = useQuery(itemQuery(props.id, props.lang));
  const card = query.data;
  const item = card?.items[props.id] ?? props.book.items[props.id];
  const maker = card ? madeBy(card, props.id)[0] : undefined;
  const station = maker?.at[0];
  const recipeNote = useCallback(
    (recipe: Recipe) => {
      const notes = [
        yieldNote(recipe, intl),
        recipe.skill ? null : skillOf(recipe, intl),
      ].filter((note) => note !== null);
      return notes.length ? notes.join(" · ") : null;
    },
    [intl],
  );
  return (
    <ItemCard
      item={item ?? { name: "" }}
      slice={card}
      error={query.isError}
      onOpen={props.onOpen}
      onClose={props.onClose}
      facts={
        <Typography variant="caption" color="text.secondary" component="div">
          <QualityNote item={item} />
          <PackTag pack={item?.facts?.pack} intl={intl} />
        </Typography>
      }
      recipeNote={recipeNote}
      actions={{
        makers:
          card && station ? (
            <Button
              component={Link}
              href={`/tools/recipes/${pageOfStation(wantOf(station))}?${new URLSearchParams(
                {
                  station: slugOf(nameIn(card, station)),
                  want: wantOf(props.id),
                },
              )}`}
              onClick={props.onClose}
            >
              <FormattedMessage
                id="pages.tools.recipes.open"
                values={{ station: nameIn(card, station) }}
              />
            </Button>
          ) : undefined,
      }}
    />
  );
}

export function RecipesScreen(props: {
  page: RecipePage;
  stations: StationEntry[];
  // The default station's slice, rendered on the server.
  first: Book;
}) {
  const { page, stations, first } = props;
  const { lang } = useParams<{ lang: string }>();
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  // The form an address names: its station (by slug, or an old address's
  // def), and the item it wants.
  const asked = useMemo((): RecipeForm => {
    const want = params.get("want");
    return {
      station: stationOf(stations, params.get("station")).slug,
      want: want ? wantOf(want) : null,
    };
  }, [stations, params]);
  // The thing whose card is open; a click in the tree opens another.
  const [open, setOpen] = useState<string | null>(null);
  const { control, getValues, reset } = useForm<RecipeForm>({
    defaultValues: asked,
  });
  const station = useWatch({ control, name: "station" });
  const want = useWatch({ control, name: "want" });
  const entry = stations.find((s) => s.slug === station) ?? stations[0];
  const book = useQuery({
    ...stationQuery(page, entry.slug, lang),
    initialData: entry.slug === stations[0].slug ? first : undefined,
  }).data;
  const scope = useMemo(
    () => (book ? { book, intl, onOpen: setOpen } : null),
    [book, intl],
  );
  const at = `thing:${entry.def}`;
  const recipes = book?.recipes.filter((r) => r.at.includes(at)) ?? [];
  // What the station makes, each item once, by its key in the address.
  const items = [...new Set(recipes.map((r) => wantOf(r.out[0].item)))];
  const productOf = (key: string) =>
    recipes.find((r) => wantOf(r.out[0].item) === key)!.out[0].item;
  // An item the station does not make is ignored.
  const wanted = want && items.includes(want) ? want : null;
  const rows = wanted
    ? recipes.filter((r) => wantOf(r.out[0].item) === wanted)
    : recipes;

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
    const next = new URLSearchParams({ station: entry.slug });
    if (wanted) {
      next.set("want", wanted);
    }
    if (next.toString() !== params.toString()) {
      router.replace(`${pathname}?${next}`, { scroll: false });
    }
  }, [entry.slug, wanted, params, pathname, router]);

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
                getOptionLabel={(s) => s.name}
                isOptionEqualToValue={(a, b) => a.slug === b.slug}
                disableClearable
                value={stations.find((s) => s.slug === field.value) ?? entry}
                onChange={(_, value) => field.onChange(value.slug)}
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
                getOptionLabel={(key) =>
                  book ? nameIn(book, productOf(key)) : key
                }
                value={wanted}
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
            disabled={!wanted}
            onClick={() => reset({ station: entry.slug, want: null })}
          >
            <FormattedMessage id="pages.tools.recipes.clear" />
          </Button>
        </Stack>
        <TableContainer>
          <StyledGroupTable size="small">
            <TableHead>
              <TableRow>
                {["item", "ingredients"].map((head) => (
                  <TableCell key={head}>
                    <FormattedMessage id={`pages.tools.recipes.head.${head}`} />
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {scope
                ? rows.map((recipe, k) => (
                    <TableRow key={k}>
                      <TableCell>
                        <Thing
                          book={scope.book}
                          id={recipe.out[0].item}
                          amount={
                            recipe.out[0].n === 1
                              ? undefined
                              : amountOf(recipe.out[0].n)
                          }
                        >
                          <Named id={recipe.out[0].item} scope={scope} />
                        </Thing>
                        <Notes recipe={recipe} station={at} scope={scope} />
                      </TableCell>
                      <TableCell>
                        <Ingredients recipe={recipe} scope={scope} />
                      </TableCell>
                    </TableRow>
                  ))
                : null}
            </TableBody>
          </StyledGroupTable>
        </TableContainer>
        {open && book ? (
          <CraftingProvider
            book={book}
            sheets={book.sheets ?? {}}
            basePath={BASE_PATH}
            onOpen={setOpen}
          >
            <Card
              id={open}
              lang={lang}
              book={book}
              onOpen={setOpen}
              onClose={() => setOpen(null)}
            />
          </CraftingProvider>
        ) : null}
      </Container>
      <ArchiveFooter />
    </>
  );
}
