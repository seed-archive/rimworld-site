"use client";

import type { FC } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";

import { DatabasePage } from "@/components/database/DatabasePage";
import { Picture } from "@/components/database/Picture";
import type { UniqueRow, UniqueTrait } from "@/lib/rimworld/unique";

const PREFIX = "pages.database.uniqueWeapons";

// The kinds of target the page explains, in its order.
const TARGETS = ["tox", "emp", "incendiary", "paralytic"];

export interface IUniqueWeaponsPageProps {
  rows: UniqueRow[];
  traits: (UniqueTrait & { def: string; fits: string[] })[];
  labels: Record<string, string>;
}

// The database's unique weapons: how traits are rolled, what each does to
// whom, the toxic minigun, every weapon's worst and best roll, and every
// trait (seed-archive/rimworld-site#14).
export const UniqueWeaponsPage: FC<IUniqueWeaponsPageProps> = ({
  rows,
  traits,
  labels,
}) => {
  const intl = useIntl();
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
          <TableCell key={id}>
            <FormattedMessage id={`${PREFIX}.head.${id}`} />
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
  return (
    <DatabasePage page="uniqueWeapons" crumb="archive.db.uniqueWeapons">
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        <FormattedMessage id={`${PREFIX}.rollTitle`} />
      </Typography>
      <Typography gutterBottom>
        <FormattedMessage id={`${PREFIX}.roll`} />
      </Typography>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        <FormattedMessage id={`${PREFIX}.targetTitle`} />
      </Typography>
      {TARGETS.map((id) => (
        <Typography key={id} gutterBottom>
          <FormattedMessage
            id={`${PREFIX}.target.${id}`}
            values={{ b: (text) => <b>{text}</b> }}
          />
        </Typography>
      ))}
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        <FormattedMessage id={`${PREFIX}.minigunTitle`} />
      </Typography>
      <Typography gutterBottom>
        <FormattedMessage id={`${PREFIX}.minigun`} />
      </Typography>
      <Typography variant="h5" component="h2" sx={{ mt: 4 }} gutterBottom>
        <FormattedMessage id={`${PREFIX}.weaponsTitle`} />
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
        <FormattedMessage id={`${PREFIX}.traitsTitle`} />
      </Typography>
      <TableContainer sx={{ mb: 3 }}>
        <Table size="small">
          {head(["trait", "does", "fits"])}
          <TableBody>
            {traits.map((t) => (
              <TableRow key={t.def} id={t.def}>
                <TableCell>{t.label}</TableCell>
                <TableCell>
                  {intl.formatList(effects(t), { type: "unit" }) || (
                    <FormattedMessage id={`${PREFIX}.nothing`} />
                  )}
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
