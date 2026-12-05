import type { FC, ReactNode } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { IntlShape } from "react-intl";

import { rich } from "@/components/database/Craft";
import { DatabasePage } from "@/components/database/DatabasePage";
import { Picture } from "@/components/database/Picture";
import type { UniqueRow, UniqueTrait } from "@/lib/rimworld/unique";

const PREFIX = "pages.database.uniqueWeapons";

// The kinds of target the page explains, in its order.
const TARGETS = ["tox", "emp", "incendiary", "paralytic"];

export interface IUniqueWeaponsPageProps {
  // `serverIntl`: the page renders on the server, its rows sent once as HTML.
  intl: IntlShape;
  rows: UniqueRow[];
  traits: (UniqueTrait & { def: string; fits: string[] })[];
  labels: Record<string, string>;
}

// The database's unique weapons: how traits are rolled, what each does to
// whom, the toxic minigun, every weapon's worst and best roll, and every
// trait (seed-archive/rimworld-site#14).
export const UniqueWeaponsPage: FC<IUniqueWeaponsPageProps> = ({
  intl,
  rows,
  traits,
  labels,
}) => {
  const say = (id: string) => intl.formatMessage({ id: `${PREFIX}.${id}` });
  const n = (v: number, digits = 1) =>
    intl.formatNumber(v, { maximumFractionDigits: digits });
  const pct = (v: number) => intl.formatNumber(v, { style: "percent" });
  const range = (
    [low, high]: [number, number],
    format: (v: number) => string,
  ) =>
    low === high
      ? format(low)
      : intl.formatMessage(
          { id: `${PREFIX}.range` },
          { low: format(low), high: format(high) },
        );
  const signed = (v: number) =>
    intl.formatNumber(v, { style: "percent", signDisplay: "always" });
  const effects = (t: UniqueTrait) => [
    ...Object.entries(t.effects).map(([key, value]) =>
      intl.formatMessage(
        { id: `${PREFIX}.effect.${key}` },
        { value: key.startsWith("x") ? n(value, 2) : signed(value) },
      ),
    ),
    ...(t.damage
      ? [intl.formatMessage({ id: `${PREFIX}.damageKind.${t.damage}` })]
      : []),
    ...t.extra.map(({ def, amount }) =>
      intl.formatMessage({ id: `${PREFIX}.damageKind.${def}` }, { amount }),
    ),
  ];
  const head = (ids: string[]) => (
    <TableHead>
      <TableRow>
        {ids.map((id) => (
          <TableCell key={id}>{say(`head.${id}`)}</TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
  return (
    <DatabasePage page="uniqueWeapons" crumb="archive.db.uniqueWeapons">
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        {say("rollTitle")}
      </Typography>
      <Typography gutterBottom>{say("roll")}</Typography>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        {say("targetTitle")}
      </Typography>
      {TARGETS.map((id) => (
        <Typography key={id} gutterBottom>
          {rich(
            intl.formatMessage(
              { id: `${PREFIX}.target.${id}` },
              { b: (text: ReactNode[]) => <b>{text}</b> },
            ),
          )}
        </Typography>
      ))}
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        {say("minigunTitle")}
      </Typography>
      <Typography gutterBottom>{say("minigun")}</Typography>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        {say("weaponsTitle")}
      </Typography>
      <TableContainer sx={{ mb: 3 }}>
        <Table size="small">
          {head([
            "weapon",
            "base",
            "damage",
            "pierce",
            "accuracy",
            "burst",
            "rounds",
          ])}
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.def} id={r.def}>
                <TableCell>
                  <Picture sheet="weapons" def={r.def}>
                    {r.label}
                  </Picture>
                </TableCell>
                <TableCell>
                  {r.burst > 1
                    ? `${n(r.damage, 0)} × ${r.burst}`
                    : n(r.damage, 0)}
                </TableCell>
                <TableCell>{range(r.damageRange, (v) => n(v))}</TableCell>
                <TableCell>{range(r.pierceRange, pct)}</TableCell>
                <TableCell>{range(r.accuracyRange, pct)}</TableCell>
                <TableCell>{range(r.burstRange, (v) => n(v))}</TableCell>
                <TableCell>
                  {intl.formatList(
                    r.rounds.map(({ trait, chance }) =>
                      intl.formatMessage(
                        { id: `${PREFIX}.chance` },
                        { name: labels[trait], chance: pct(chance) },
                      ),
                    ),
                    { type: "unit" },
                  ) || "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        {say("traitsTitle")}
      </Typography>
      <TableContainer sx={{ mb: 3 }}>
        <Table size="small">
          {head(["trait", "does", "fits"])}
          <TableBody>
            {traits.map((t) => (
              <TableRow key={t.def} id={t.def}>
                <TableCell>{t.label}</TableCell>
                <TableCell>
                  {intl.formatList(effects(t), { type: "unit" }) ||
                    say("nothing")}
                </TableCell>
                <TableCell>
                  {intl.formatList(t.fits, { type: "conjunction" })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </DatabasePage>
  );
};
