"use client";

import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { RecipeFinder } from "@seed-archive/ui/crafting";
import { PageTrail } from "@seed-archive/ui/page-trail";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { CraftingScope, useCrafting } from "@/components/database/Craft";
import { choose, FULL_DEPTH } from "@/lib/crafting";
import type { RecipeData } from "@/lib/rimworld/craft";
import { BASE_PATH } from "@/lib/site";

// The fields for what you have: our own choice, as No Man's Sky's three; most
// recipes of the game take one to three things.
const SLOTS = 3;

// The archive's shared recipe search over every recipe of the game: by what you
// have, what you want, and the bench; every thing opens its window.
function Finder() {
  const { book, sheets } = useCrafting();
  const stations = [...new Set(book.recipes.flatMap((r) => r.at))].sort(
    (a, b) =>
      (book.items[a]?.name ?? a).localeCompare(book.items[b]?.name ?? b),
  );
  return (
    <RecipeFinder
      book={book}
      sheets={sheets.card}
      upSheets={sheets.up}
      basePath={BASE_PATH}
      slots={SLOTS}
      stations={stations}
      choose={choose}
      depth={FULL_DEPTH}
    />
  );
}

// The database's recipe book.
export function RecipeBook({ data }: { data: RecipeData }) {
  const { lang } = useParams<{ lang: string }>();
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
        <CraftingScope data={data}>
          <Finder />
        </CraftingScope>
      </Container>
      <ArchiveFooter />
    </>
  );
}
