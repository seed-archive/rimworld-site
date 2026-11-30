"use client";

import Stack from "@mui/material/Stack";
import { SlotTile } from "@seed-archive/ui/slot-tile";
import type { ReactNode } from "react";

import animals from "@/lib/rimworld/icons/animals.json";
import genes from "@/lib/rimworld/icons/genes.json";
import weapons from "@/lib/rimworld/icons/weapons.json";
import { BASE_PATH } from "@/lib/site";

// The sprites of the pages that list defs of their own, as the RimWorld
// generator draws them from the game's textures (`public/icons/<sheet>.webp`,
// each def's tile in `lib/rimworld/icons/<sheet>.json`): animals, genes and
// xenotypes, and the weapons sheet the unique weapons are in.
const SHEETS = { animals, genes, weapons };
export type SheetName = keyof typeof SHEETS;

export interface IPictureProps {
  sheet: SheetName;
  def: string;
  children: ReactNode;
}

// A def's picture in its slot, with its name beside it.
export function Picture({ sheet, def, children }: IPictureProps) {
  const { columns, tiles } = SHEETS[sheet];
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <SlotTile
        tile={(tiles as Record<string, number>)[def]}
        sprite={{ src: `/icons/${sheet}.webp`, columns }}
        basePath={BASE_PATH}
      />
      <span>{children}</span>
    </Stack>
  );
}
