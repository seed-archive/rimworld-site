"use client";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";

import { DatabasePage } from "@/components/database/DatabasePage";
import {
  NameFilters,
  PackNote,
  useNameFilter,
} from "@/components/database/Filters";
import { signed, value } from "@/lib/rimworld/format";

// The diseases and wounds as the RimWorld generator writes them
// (`lib/rimworld/diseases.json`), each keyed by the game's def. Severity is a
// share: 1 is 100 %.
export enum DiseaseKind {
  immunity = "immunity",
  chronic = "chronic",
  disease = "disease",
  condition = "condition",
}
export type Disease = {
  def: string;
  label: string;
  pack: string;
  kind: DiseaseKind;
  // The event that brings it strikes animals.
  animals: boolean;
  // Severity a day before immunity, and the random factor a case draws.
  worsens: number | null;
  worsensFactor: number[] | null;
  // Immunity a day while sick; severity a day once immune.
  immunity: number | null;
  recovers: number | null;
  // Severity a day a tend adds at full quality; the hours it holds (null
  // for good).
  tended: number | null;
  tendHours: number | null;
  tendable: boolean;
  lethal: number | null;
  // Days until it goes on its own.
  lasts: number[] | null;
  // Days to full immunity; days to death untended before immunity.
  immuneDays: number | null;
  deathDays: number[] | null;
  // What each severity does, from the least.
  stages: Stage[];
  cures: Cure[];
  // For a disease event: each biome that brings it with the mean days
  // between it there (Strive to survive), shortest first; and the share of
  // the colony one event strikes.
  every: [string, number][];
  victims: number[] | null;
  // The conditions that bring it on; its chance a birthday at the end of the
  // race's life expectancy.
  causes: string[];
  birthday: number | null;
};
// What a stage does: a share added to pain, a capacity, hunger or a body
// part's efficiency; a factor (×) on pain, a capacity, hunger or tiredness; a
// cap on a capacity; a stat's offset or factor in the stat's style; or the
// mean days between vomiting, mental breaks or death.
export enum StageEffectKind {
  pain = "pain",
  painFactor = "painFactor",
  capacity = "capacity",
  capacityFactor = "capacityFactor",
  capacityMax = "capacityMax",
  stat = "stat",
  statFactor = "statFactor",
  hunger = "hunger",
  hungerFactor = "hungerFactor",
  restFactor = "restFactor",
  partEfficiency = "partEfficiency",
  vomit = "vomit",
  breaks = "breaks",
  death = "death",
}
export type StageEffect = {
  kind: StageEffectKind;
  subject: string | null;
  value: number;
  style: string | null;
};
export type Stage = {
  severity: number;
  label: string | null;
  threatening: boolean;
  effects: StageEffect[];
};
// A surgery that removes it, a biosculpter cycle that may cure it, a
// condition (an implant, a drug's high) or a gene that keeps it away.
export enum CureKind {
  surgery = "surgery",
  biosculpter = "biosculpter",
  immune = "immune",
  gene = "gene",
}
export type Cure = { kind: CureKind; label: string; by: string | null };
export type Injury = {
  def: string;
  label: string;
  pack: string;
  // Blood lost a day, and pain, for each point of damage.
  bleed: number;
  infection: number | null;
  pain: number;
  // The chance it scars, for a wound of 14 damage or more; null: never.
  scar: number | null;
};
export type DiseasesData = { diseases: Disease[]; injuries: Injury[] };

// The effects shown as a factor (×) and as mean days.
const FACTOR_EFFECTS = new Set([
  StageEffectKind.painFactor,
  StageEffectKind.capacityFactor,
  StageEffectKind.statFactor,
  StageEffectKind.hungerFactor,
  StageEffectKind.restFactor,
]);
const DAYS_EFFECTS = new Set([
  StageEffectKind.vomit,
  StageEffectKind.breaks,
  StageEffectKind.death,
]);

const DISEASE_HEADS = [
  "disease",
  "worsens",
  "immunity",
  "race",
  "tended",
  "lethal",
  "stages",
  "catching",
  "cures",
] as const;
const INJURY_HEADS = ["wound", "bleed", "infection", "pain", "scars"] as const;

export interface IDiseasesPageProps {
  data: DiseasesData;
}

// The database's diseases and wounds: the diseases in four groups (raced by
// immunity, chronic, other diseases, other deadly conditions), by name within
// a group; then every kind of wound.
export function DiseasesPage({ data }: IDiseasesPageProps) {
  const intl = useIntl();
  const diseases = useNameFilter(data.diseases);
  const pct = (v: number) =>
    intl.formatNumber(v, { style: "percent", maximumFractionDigits: 2 });
  const perDay = (v: number) =>
    intl.formatMessage(
      { id: "pages.database.diseases.perDay" },
      {
        value: intl.formatNumber(v, {
          ...signed,
          style: "percent",
          maximumFractionDigits: 2,
        }),
      },
    );
  const days = (pair: number[]) =>
    pair[0] === pair[1]
      ? intl.formatNumber(pair[0])
      : intl.formatMessage(
          { id: "pages.database.diseases.range" },
          { low: pair[0], high: pair[1] },
        );
  // A stage effect's value as the game shows it: a stat in its style, a
  // factor as ×percent, days as a number, the rest as a signed share.
  const effectValue = (e: StageEffect) => {
    if (DAYS_EFFECTS.has(e.kind)) {
      return intl.formatNumber(e.value, { maximumFractionDigits: 2 });
    }
    if (FACTOR_EFFECTS.has(e.kind)) {
      return value(intl, "×", e.value);
    }
    if (e.kind === StageEffectKind.stat) {
      return value(intl, "+", e.value, e.style ?? undefined);
    }
    if (e.kind === StageEffectKind.capacityMax) {
      return pct(e.value);
    }
    return value(intl, "+", e.value, "PercentZero");
  };
  const stageLine = (s: Stage) =>
    intl.formatMessage(
      {
        id: s.threatening
          ? "pages.database.diseases.stageThreatening"
          : "pages.database.diseases.stage",
      },
      {
        label: s.label ?? "—",
        severity: pct(s.severity),
        effects: intl.formatList(
          s.effects.map((e) =>
            intl.formatMessage(
              { id: `pages.database.diseases.effect.${e.kind}` },
              { subject: e.subject, value: effectValue(e) },
            ),
          ),
        ),
      },
    );
  const catching = (d: Disease) => [
    ...(d.every.length > 0
      ? [
          intl.formatMessage(
            { id: "pages.database.diseases.every" },
            {
              days: days([d.every[0][1], d.every[d.every.length - 1][1]]),
              biome: d.every[0][0],
            },
          ),
        ]
      : []),
    ...(d.victims
      ? [
          intl.formatMessage(
            { id: "pages.database.diseases.victims" },
            { low: pct(d.victims[0]), high: pct(d.victims[1]) },
          ),
        ]
      : []),
    ...(d.birthday !== null
      ? [
          intl.formatMessage(
            { id: "pages.database.diseases.birthday" },
            { chance: pct(d.birthday) },
          ),
        ]
      : []),
    ...(d.causes.length > 0
      ? [
          intl.formatMessage(
            { id: "pages.database.diseases.causes" },
            { list: intl.formatList(d.causes) },
          ),
        ]
      : []),
  ];
  const cure = (c: Cure) =>
    intl.formatMessage(
      { id: `pages.database.diseases.cure.${c.kind}` },
      { label: c.label, by: c.by },
    );
  const sorted = [...diseases.shown].sort((a, b) =>
    a.label.localeCompare(b.label),
  );
  const injuries = [...data.injuries].sort((a, b) =>
    a.label.localeCompare(b.label),
  );
  return (
    <DatabasePage page="diseases" crumb="archive.db.diseases">
      <NameFilters control={diseases.control} packs={diseases.packs} />
      {Object.values(DiseaseKind).map((kind) => {
        const rows = sorted.filter((d) => d.kind === kind);
        return rows.length === 0 ? null : (
          <section key={kind}>
            <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
              <FormattedMessage id={`pages.database.diseases.group.${kind}`} />
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {DISEASE_HEADS.map((h) => (
                      <TableCell key={h}>
                        <FormattedMessage
                          id={`pages.database.diseases.head.${h}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((d) => (
                    <TableRow key={d.def} id={d.def}>
                      <TableCell>
                        {d.animals ? (
                          <FormattedMessage
                            id="pages.database.diseases.animals"
                            values={{ label: d.label }}
                          />
                        ) : (
                          d.label
                        )}
                        <PackNote pack={d.pack} />
                      </TableCell>
                      <TableCell>
                        {d.worsens === null ? null : perDay(d.worsens)}
                        {d.worsensFactor && (
                          <div>
                            <FormattedMessage
                              id="pages.database.diseases.factor"
                              values={{
                                low: d.worsensFactor[0],
                                high: d.worsensFactor[1],
                              }}
                            />
                          </div>
                        )}
                        {d.lasts && (
                          <div>
                            <FormattedMessage
                              id="pages.database.diseases.lasts"
                              values={{ days: days(d.lasts) }}
                            />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {d.immunity !== null && perDay(d.immunity)}
                        {d.recovers !== null && d.immunity !== null && (
                          <div>
                            <FormattedMessage
                              id="pages.database.diseases.recovers"
                              values={{ value: perDay(d.recovers) }}
                            />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {d.immuneDays !== null && (
                          <div>
                            <FormattedMessage
                              id="pages.database.diseases.immuneIn"
                              values={{ days: d.immuneDays }}
                            />
                          </div>
                        )}
                        {d.deathDays && (
                          <div>
                            <FormattedMessage
                              id="pages.database.diseases.deadIn"
                              values={{ days: days(d.deathDays) }}
                            />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {d.tended !== null && perDay(d.tended)}
                        {d.tendable && d.tendHours !== null && (
                          <div>
                            <FormattedMessage
                              id="pages.database.diseases.tendHolds"
                              values={{ hours: d.tendHours }}
                            />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {d.lethal === null ? (
                          <FormattedMessage id="pages.database.diseases.notLethal" />
                        ) : (
                          <FormattedMessage
                            id="pages.database.diseases.lethalAt"
                            values={{ severity: pct(d.lethal) }}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        {d.stages.map((s) => (
                          <div key={s.severity}>{stageLine(s)}</div>
                        ))}
                      </TableCell>
                      <TableCell>
                        {catching(d).map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </TableCell>
                      <TableCell>
                        {d.cures.map((c) => (
                          <div key={`${c.kind}-${c.label}`}>{cure(c)}</div>
                        ))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </section>
        );
      })}
      <section>
        <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
          <FormattedMessage id="pages.database.diseases.wounds" />
        </Typography>
        <Typography gutterBottom>
          <FormattedMessage id="pages.database.diseases.woundsLead" />
        </Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {INJURY_HEADS.map((h) => (
                  <TableCell key={h}>
                    <FormattedMessage
                      id={`pages.database.diseases.head.${h}`}
                    />
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {injuries.map((i) => (
                <TableRow key={i.def} id={i.def}>
                  <TableCell>
                    {i.label}
                    <PackNote pack={i.pack} />
                  </TableCell>
                  <TableCell align="right">
                    {i.bleed === 0 ? "—" : pct(i.bleed)}
                  </TableCell>
                  <TableCell align="right">
                    {i.infection === null ? "—" : pct(i.infection)}
                  </TableCell>
                  <TableCell align="right">{pct(i.pain)}</TableCell>
                  <TableCell>
                    {i.scar === null ? (
                      <FormattedMessage id="pages.database.diseases.no" />
                    ) : (
                      <FormattedMessage
                        id="pages.database.diseases.scar"
                        values={{ chance: pct(i.scar) }}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </section>
    </DatabasePage>
  );
}
