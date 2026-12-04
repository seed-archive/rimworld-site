"use client";

import TableCell from "@mui/material/TableCell";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";

import { CreatureTable } from "@/components/database/Creatures";
import { DatabasePage } from "@/components/database/DatabasePage";
import {
  NameFilters,
  PackNote,
  useNameFilter,
} from "@/components/database/Filters";
import { Picture } from "@/components/database/Picture";
import { type Creature, CreatureKind } from "@/lib/rimworld/creatures";

// The groups of the page, in order (our own choice): Anomaly's entities, then
// the insects.
const GROUPS = [CreatureKind.entity, CreatureKind.insect];

export interface IEntitiesPageProps {
  creatures: Creature[];
}

// The database's entities and insects: every Anomaly entity and every insect,
// in two groups, by name within a group; each row's id is the def.
export function EntitiesPage({ creatures }: IEntitiesPageProps) {
  const intl = useIntl();
  const { control, shown, packs } = useNameFilter(creatures);
  const pct = (v: number) => intl.formatNumber(v, { style: "percent" });
  // How it is held: the containment it needs, how often it escapes, what a
  // study session gives, bioferrite a day.
  const holding = (c: Creature) => [
    ...(c.containment !== null
      ? [
          intl.formatMessage(
            { id: "pages.database.entities.containment" },
            { value: c.containment },
          ),
        ]
      : []),
    ...(c.escapeDays !== null
      ? [
          c.escapeDays < 0
            ? intl.formatMessage({ id: "pages.database.entities.noEscape" })
            : intl.formatMessage(
                { id: "pages.database.entities.escape" },
                { days: c.escapeDays },
              ),
        ]
      : []),
    ...(c.study
      ? [
          intl.formatMessage(
            { id: `pages.database.entities.study.${c.study.category}` },
            { knowledge: c.study.knowledge, days: c.study.days },
          ),
        ]
      : []),
    ...(c.bioferrite !== null
      ? [
          intl.formatMessage(
            { id: "pages.database.entities.bioferrite" },
            { amount: c.bioferrite },
          ),
        ]
      : []),
  ];
  // What it is weak or hardy against.
  const weak = (c: Creature) => [
    intl.formatMessage(
      { id: "pages.database.entities.flammability" },
      { value: pct(c.flammability) },
    ),
    intl.formatMessage(
      { id: "pages.database.entities.psychic" },
      { value: pct(c.psychic) },
    ),
    intl.formatMessage(
      { id: "pages.database.entities.toxic" },
      { value: pct(c.toxic) },
    ),
    ...(c.coldBonus
      ? [intl.formatMessage({ id: "pages.database.entities.cold" })]
      : []),
  ];
  const lines = (list: string[]) => (
    <TableCell>
      {list.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </TableCell>
  );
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
              extras={[
                {
                  key: "holding",
                  head: (
                    <FormattedMessage id="pages.database.entities.head.holding" />
                  ),
                  cell: (c) => lines(holding(c)),
                },
                {
                  key: "weak",
                  head: (
                    <FormattedMessage id="pages.database.entities.head.weak" />
                  ),
                  cell: (c) => lines(weak(c)),
                },
              ]}
            />
          </section>
        );
      })}
    </DatabasePage>
  );
}
