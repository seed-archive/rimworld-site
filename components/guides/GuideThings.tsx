import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { SlotTile } from "@seed-archive/ui/slot-tile";
import NextLink from "next/link";

import { localePath } from "@/lib/i18n/locales";
import {
  GUIDE_THINGS,
  ICON_SHEETS,
  spriteOf,
  THING_PAGES,
} from "@/lib/rimworld/guide-things";
import { BASE_PATH } from "@/lib/site";

export interface IGuideThingsProps {
  name: string;
  lang: string;
}

// A guide's row of things by its key (docs/guides.md → Things): each thing's
// icon from the database's sheet and its game name, linking its row on its
// database page. A key with no row of things draws nothing.
export function GuideThings({ name, lang }: IGuideThingsProps) {
  const list = GUIDE_THINGS[name];
  if (!list) {
    return null;
  }
  const page = THING_PAGES[list.page];
  const { tiles } = ICON_SHEETS[page.sheet];
  return (
    <Box
      component="ul"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        p: 0,
        listStyle: "none",
      }}
    >
      {list.defs.map((def) => (
        <li key={def}>
          <NextLink href={localePath(lang, `${page.href}#${def}`)}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <SlotTile
                tile={tiles[def]}
                sprite={spriteOf(page.sheet)}
                basePath={BASE_PATH}
              />
              <span>{page.labels[def]}</span>
            </Stack>
          </NextLink>
        </li>
      ))}
    </Box>
  );
}
