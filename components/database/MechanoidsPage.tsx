"use client";

import TableCell from "@mui/material/TableCell";
import { FormattedMessage, useIntl } from "react-intl";

import { ObtainCell, PackSections, Thing } from "@/components/database/Craft";
import { CreatureTable } from "@/components/database/Creatures";
import { DatabasePage } from "@/components/database/DatabasePage";
import { NameFilters, useNameFilter } from "@/components/database/Filters";
import { type RecipeData, recipeOf } from "@/lib/rimworld/recipe-book";
import type { Creature } from "@/lib/rimworld/creatures";

export interface IMechanoidsPageProps {
  mechs: Creature[];
  book: RecipeData;
}

// The database's mechanoids: every mech, hostile or a mechanitor's, and
// Odyssey's drones, a section a DLC, each with its toughness, attacks, combat
// power, drops and bandwidth, and how to get it (the gestation recipe of a
// mech a mechanitor makes, else where it comes from).
export function MechanoidsPage({ mechs, book }: IMechanoidsPageProps) {
  const { control, shown, packs } = useNameFilter(mechs);
  const intl = useIntl();
  const scope = { data: book, intl };
  return (
    <DatabasePage page="mechanoids" crumb="archive.db.mechanoids">
      <NameFilters control={control} packs={packs} />
      <PackSections
        intl={intl}
        items={[...shown].sort((a, b) => a.label.localeCompare(b.label))}
        packOf={(m) => m.pack}
        render={(rows) => (
          <CreatureTable
            creatures={rows}
            name={(m) => (
              <Thing scope={scope} id={`thing:${m.def}`}>
                {m.label}
              </Thing>
            )}
            extras={[
              {
                key: "bandwidth",
                head: (
                  <FormattedMessage id="pages.database.mechanoids.bandwidth" />
                ),
                cell: (m) => <TableCell align="right">{m.bandwidth}</TableCell>,
              },
              {
                key: "obtain",
                head: (
                  <FormattedMessage id="pages.database.craft.head.obtain" />
                ),
                cell: (m) => (
                  <ObtainCell
                    scope={scope}
                    ids={[`thing:${m.def}`]}
                    row={recipeOf(book, m.def)}
                  />
                ),
              },
            ]}
          />
        )}
      />
    </DatabasePage>
  );
}
