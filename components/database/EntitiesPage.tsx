"use client";

import Typography from "@mui/material/Typography";
import { FormattedMessage } from "react-intl";

import {
  type Creature,
  CreatureKind,
  CreatureTable,
} from "@/components/database/Creatures";
import { DatabasePage } from "@/components/database/DatabasePage";
import {
  NameFilters,
  PackNote,
  useNameFilter,
} from "@/components/database/Filters";
import { Picture } from "@/components/database/Picture";

// The groups of the page, in order (our own choice): Anomaly's entities, then
// the insects.
const GROUPS = [CreatureKind.entity, CreatureKind.insect];

export interface IEntitiesPageProps {
  creatures: Creature[];
}

// The database's entities and insects: every Anomaly entity and every insect,
// in two groups, by name within a group; each row's id is the def.
export function EntitiesPage({ creatures }: IEntitiesPageProps) {
  const { control, shown, packs } = useNameFilter(creatures);
  const sorted = [...shown].sort((a, b) => a.label.localeCompare(b.label));
  return (
    <DatabasePage page="entities" crumb="archive.db.entities">
      <NameFilters control={control} packs={packs} />
      {GROUPS.map((kind) => {
        const rows = sorted.filter((c) => c.kind === kind);
        return rows.length === 0 ? null : (
          <section key={kind}>
            <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
              <FormattedMessage id={`pages.database.entities.group.${kind}`} />
            </Typography>
            <CreatureTable
              creatures={rows}
              name={(c) => (
                <>
                  {
                    // The insects have their pictures in the animals' sheet;
                    // the entities have none.
                    c.kind === CreatureKind.insect ? (
                      <Picture sheet="animals" def={c.def}>
                        {c.label}
                      </Picture>
                    ) : (
                      c.label
                    )
                  }
                  <PackNote pack={c.pack} />
                </>
              )}
            />
          </section>
        );
      })}
    </DatabasePage>
  );
}
