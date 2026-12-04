"use client";

import Link from "@mui/material/Link";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";

import { DatabasePage } from "@/components/database/DatabasePage";

// The research projects as the RimWorld generator writes them
// (`lib/rimworld/research.json`), in the game's English labels, each keyed by
// the game's def. `cost` is what a colony at industrial tech or above pays,
// `tribeCost` what a tribal start pays; an Anomaly project's cost is
// knowledge of its `knowledge` category.
type Named = { def: string; label: string };
// What a finished project opens, as the generator names it: a building or
// floor to build, a thing to make, a bill, a plant to sow, a psychic ritual.
enum UnlockKind {
  build = "build",
  make = "make",
  recipe = "recipe",
  sow = "sow",
  ritual = "ritual",
}
type Unlock = Named & { kind: UnlockKind };
export type Research = Named & {
  pack: string;
  tab: string;
  tech: string;
  cost: number;
  tribeCost: number;
  knowledge: string | null;
  bench: Named | null;
  facilities: Named[];
  prerequisites: string[];
  techprints: number;
  // Each techprint's market value, and the faction categories whose traders
  // and rewards hold them.
  techprintPrice: number;
  techprintHolders: string[];
  unlocks: Unlock[];
};
export type ResearchData = { research: Research[] };

// The page's groups in order: the game's tech levels (`TechLevel`), then the
// Anomaly tab, whose projects have none.
enum Group {
  Neolithic = "Neolithic",
  Medieval = "Medieval",
  Industrial = "Industrial",
  Spacer = "Spacer",
  Ultra = "Ultra",
  Anomaly = "Anomaly",
}
// The research tab of Anomaly's projects (`ResearchTabDef`).
const ANOMALY_TAB = "Anomaly";

const groupOf = (r: Research) =>
  r.tab === ANOMALY_TAB ? Group.Anomaly : r.tech;

// "" is every value of a filter.
type Filter = { text: string; pack: string };
const ANY = "";
const HEADS = [
  "project",
  "pack",
  "cost",
  "tribeCost",
  "bench",
  "facilities",
  "prerequisites",
  "techprints",
  "unlocks",
] as const;

// The database's research: every project, by tech level and then by cost;
// each row's id is the def, and a prerequisite links to its row.
export function ResearchPage({ data }: { data: ResearchData }) {
  const intl = useIntl();
  const { control } = useForm<Filter>({
    defaultValues: { text: "", pack: ANY },
  });
  const filter = useWatch({ control }) as Filter;
  const labels = new Map(data.research.map((r) => [r.def, r.label]));
  const text = filter.text.trim().toLowerCase();
  // The name filter finds a project by its own name or by anything it opens,
  // so "wind turbine" finds Electricity.
  const matches = (r: Research) =>
    [r, ...r.unlocks].some((n) => n.label.toLowerCase().includes(text));
  const shown = data.research
    .filter(
      (r) =>
        (filter.pack === ANY || r.pack === filter.pack) &&
        (text === "" || matches(r)),
    )
    .sort((a, b) => a.cost - b.cost || a.label.localeCompare(b.label));
  const packs = [...new Set(data.research.map((r) => r.pack))];
  const label = (id: string) =>
    intl.formatMessage({ id: `pages.database.research.filter.${id}` });
  const bench = (r: Research) => {
    if (r.knowledge !== null) {
      return intl.formatMessage({
        id: `pages.database.research.knowledge.${r.knowledge}`,
      });
    }
    return (
      r.bench?.label ??
      intl.formatMessage({ id: "pages.database.research.anyBench" })
    );
  };
  return (
    <DatabasePage page="research" crumb="archive.db.research">
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ my: 3, flexWrap: "wrap" }}
        useFlexGap
      >
        <Controller
          name="text"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              label={label("text")}
              sx={{ minWidth: 220 }}
            />
          )}
        />
        <Controller
          name="pack"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              size="small"
              label={label("pack")}
              sx={{ minWidth: 180 }}
              slotProps={{
                inputLabel: { shrink: true },
                select: { displayEmpty: true },
              }}
            >
              <MenuItem value={ANY}>
                <FormattedMessage id="pages.database.research.filter.any" />
              </MenuItem>
              {packs.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Stack>
      {Object.values(Group).map((group) => {
        const projects = shown.filter((r) => groupOf(r) === group);
        if (projects.length === 0) {
          return null;
        }
        return (
          <section key={group}>
            <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
              <FormattedMessage id={`pages.database.research.group.${group}`} />
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {HEADS.map((h) => (
                      <TableCell key={h}>
                        <FormattedMessage
                          id={`pages.database.research.head.${h}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {projects.map((r) => (
                    <TableRow key={r.def} id={r.def}>
                      <TableCell>{r.label}</TableCell>
                      <TableCell>{r.pack}</TableCell>
                      <TableCell align="right">
                        {intl.formatNumber(r.cost)}
                      </TableCell>
                      <TableCell align="right">
                        {r.tribeCost === r.cost
                          ? ""
                          : intl.formatNumber(r.tribeCost)}
                      </TableCell>
                      <TableCell>{bench(r)}</TableCell>
                      <TableCell>
                        {intl.formatList(r.facilities.map((f) => f.label))}
                      </TableCell>
                      <TableCell>
                        {r.prerequisites.map((p) => (
                          <div key={p}>
                            <Link href={`#${p}`}>{labels.get(p)}</Link>
                          </div>
                        ))}
                      </TableCell>
                      <TableCell align="right">
                        {r.techprints > 0
                          ? intl.formatMessage(
                              { id: "pages.database.research.techprintCell" },
                              {
                                count: r.techprints,
                                price: r.techprintPrice,
                                holders: intl.formatList(
                                  r.techprintHolders.map((h) =>
                                    intl.formatMessage({
                                      id: `pages.database.research.holders.${h}`,
                                    }),
                                  ),
                                ),
                              },
                            )
                          : ""}
                      </TableCell>
                      <TableCell>
                        {Object.values(UnlockKind).map((kind) => {
                          const opened = r.unlocks.filter(
                            (u) => u.kind === kind,
                          );
                          return opened.length === 0 ? null : (
                            <div key={kind}>
                              <FormattedMessage
                                id={`pages.database.research.unlock.${kind}`}
                                values={{
                                  list: intl.formatList(
                                    opened.map((u) => u.label),
                                  ),
                                  b: (chunks) => <b>{chunks}</b>,
                                }}
                              />
                            </div>
                          );
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </section>
        );
      })}
    </DatabasePage>
  );
}
