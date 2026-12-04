"use client";

import type { ReactNode } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { FormattedMessage, type IntlShape, useIntl } from "react-intl";

// The mechanoids, insects and Anomaly entities as the RimWorld generator
// writes them (`lib/rimworld/creatures.json`), each keyed by the game's def.
type Attack = { label: string; power: number; cooldown: number; kind: string };
type Gun = {
  label: string;
  damage: number | null;
  burst: number;
  range: number | null;
};
type Leaving = {
  label: string;
  min: number;
  max: number;
  hostileOnly: boolean;
};
export enum CreatureKind {
  mechanoid = "mechanoid",
  insect = "insect",
  entity = "entity",
}
export type Creature = {
  def: string;
  label: string;
  pack: string;
  kind: CreatureKind;
  body: number;
  health: number;
  // Sharp, blunt, heat.
  armour: number[];
  speed: number;
  melee: Attack[];
  guns: Gun[];
  // What butchering (shredding or smashing a mechanoid) gives at full
  // efficiency, and what it leaves where it dies.
  butchered: Leaving[];
  killed: Leaving[];
  meat: number;
  meatLabel: string | null;
  leather: number;
  leatherLabel: string | null;
};
export type CreaturesData = { creatures: Creature[] };

// The columns after the name, in order.
const HEADS = [
  "health",
  "body",
  "armour",
  "speed",
  "melee",
  "guns",
  "drops",
] as const;

// A count or a range of a thing, "15 steel" or "10–20 bioferrite".
function leavingText(intl: IntlShape, l: Leaving) {
  const amount =
    l.min === l.max
      ? intl.formatNumber(l.min)
      : intl.formatMessage(
          { id: "pages.database.creatures.range" },
          { low: l.min, high: l.max },
        );
  return intl.formatMessage(
    {
      id: l.hostileOnly
        ? "pages.database.creatures.leavingHostile"
        : "pages.database.creatures.leaving",
    },
    { amount, label: l.label },
  );
}

// What a corpse gives butchered: its products, its meat and its leather.
function butcheredList(intl: IntlShape, c: Creature) {
  const meat =
    c.meat > 0
      ? [
          c.meatLabel === null
            ? intl.formatMessage(
                { id: "pages.database.creatures.meat" },
                { amount: c.meat },
              )
            : leavingText(intl, {
                label: c.meatLabel,
                min: c.meat,
                max: c.meat,
                hostileOnly: false,
              }),
        ]
      : [];
  const leather =
    c.leather > 0 && c.leatherLabel !== null
      ? [
          leavingText(intl, {
            label: c.leatherLabel,
            min: c.leather,
            max: c.leather,
            hostileOnly: false,
          }),
        ]
      : [];
  return [...c.butchered.map((l) => leavingText(intl, l)), ...meat, ...leather];
}

export interface ICreatureTableProps {
  creatures: Creature[];
  // The name cell of a row (with its picture).
  name: (c: Creature) => ReactNode;
  // A last column, its head and its cell (how to get a mechanoid).
  extra?: { head: ReactNode; cell: (c: Creature) => ReactNode };
}

// The creatures' table: their toughness, speed, attacks and what they drop.
export function CreatureTable({ creatures, name, extra }: ICreatureTableProps) {
  const intl = useIntl();
  const n = (v: number) => intl.formatNumber(v, { maximumFractionDigits: 2 });
  const pct = (v: number) => intl.formatNumber(v, { style: "percent" });
  return (
    <TableContainer sx={{ mb: 3 }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>
              <FormattedMessage id="pages.database.creatures.head.name" />
            </TableCell>
            {HEADS.map((h) => (
              <TableCell key={h}>
                <FormattedMessage id={`pages.database.creatures.head.${h}`} />
              </TableCell>
            ))}
            {extra ? <TableCell>{extra.head}</TableCell> : null}
          </TableRow>
        </TableHead>
        <TableBody>
          {creatures.map((c) => {
            const butchered = butcheredList(intl, c);
            return (
              <TableRow key={c.def} id={c.def}>
                <TableCell>{name(c)}</TableCell>
                <TableCell align="right">{`×${n(c.health)}`}</TableCell>
                <TableCell align="right">{n(c.body)}</TableCell>
                <TableCell>{c.armour.map((a) => pct(a)).join(" / ")}</TableCell>
                <TableCell align="right">
                  <FormattedMessage
                    id="pages.database.creatures.speed"
                    values={{ speed: c.speed }}
                  />
                </TableCell>
                <TableCell>
                  {c.melee.map((a) => (
                    <div key={`${a.label}-${a.power}`}>
                      <FormattedMessage
                        id="pages.database.creatures.attack"
                        values={{
                          label: a.label,
                          power: a.power,
                          cooldown: n(a.cooldown),
                          kind: intl.formatMessage({
                            id: `pages.database.creatures.damage.${a.kind}`,
                          }),
                        }}
                      />
                    </div>
                  ))}
                </TableCell>
                <TableCell>
                  {c.guns.map((g) => (
                    <div key={g.label}>
                      <FormattedMessage
                        id="pages.database.creatures.gun"
                        values={{
                          label: g.label,
                          damage: g.damage === null ? "—" : n(g.damage),
                          burst: g.burst,
                          range: g.range === null ? "—" : n(g.range),
                        }}
                      />
                    </div>
                  ))}
                </TableCell>
                <TableCell>
                  {butchered.length > 0 && (
                    <div>
                      <FormattedMessage
                        id={`pages.database.creatures.butchered.${c.kind}`}
                        values={{ list: intl.formatList(butchered) }}
                      />
                    </div>
                  )}
                  {c.killed.length > 0 && (
                    <div>
                      <FormattedMessage
                        id="pages.database.creatures.killed"
                        values={{
                          list: intl.formatList(
                            c.killed.map((l) => leavingText(intl, l)),
                          ),
                        }}
                      />
                    </div>
                  )}
                </TableCell>
                {extra ? extra.cell(c) : null}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
