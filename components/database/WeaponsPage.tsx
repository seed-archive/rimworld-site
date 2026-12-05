import type { ReactNode } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { IntlShape } from "react-intl";

import {
  Head,
  ObtainCell,
  PackSections,
  QualityTable,
  rich,
  Thing,
} from "@/components/database/Craft";
import { DatabasePage } from "@/components/database/DatabasePage";
import Link from "@/components/LocaleLink";
import { type RecipeData, recipeOf } from "@/lib/rimworld/recipe-book";

// One weapon as the RimWorld generator writes it (`lib/rimworld/weapons.json`).
export type Weapon = {
  def: string;
  label: string;
  pack: string;
  category: string;
  tech: string | null;
  mass: number | null;
  ranged?: {
    damage: number | null;
    pierce: number | null;
    burst: number;
    range: number | null;
    warmup: number;
    cooldown: number;
    accuracy: (number | null)[];
    dps: number | null;
  };
  melee?: {
    power: number;
    cooldown: number;
    kind: string;
    dps: number;
    dpsMax: number;
  };
};

export type Quality = Record<
  string,
  { factors: number[]; maxGain: (number | null)[] }
>;

// What quality changes on a weapon (`StatPart_Quality` of these stats).
const WEAPON_QUALITY = [
  "MeleeWeapon_DamageMultiplier",
  "RangedWeapon_DamageMultiplier",
  "RangedWeapon_ArmorPenetrationMultiplier",
  "AccuracyShort",
  "MarketValue",
];

// The game's tech levels in order, for sorting within a DLC.
const TECH_ORDER = [
  "Neolithic",
  "Medieval",
  "Industrial",
  "Spacer",
  "Ultra",
  "Archotech",
];
const byTech = (a: Weapon, b: Weapon) =>
  TECH_ORDER.indexOf(a.tech ?? "") - TECH_ORDER.indexOf(b.tech ?? "");

// The database's weapons (the owner, 2026-11-27: what quality does first, then
// a section a DLC, each weapon with its recipe): ranged and melee tables. It
// renders on the server (`intl` is `serverIntl`): no filter, so the rows reach
// the browser once, as HTML.
export function WeaponsPage(props: {
  intl: IntlShape;
  weapons: Weapon[];
  book: RecipeData;
  quality: Quality;
}) {
  const { intl } = props;
  const scope = { data: props.book, intl };
  const n = (v: number | null | undefined, digits = 1) =>
    v == null ? "—" : intl.formatNumber(v, { maximumFractionDigits: digits });
  const pct = (v: number | null | undefined) =>
    v == null ? "—" : intl.formatNumber(v, { style: "percent" });
  const name = (w: Weapon) => <Thing scope={scope} id={`thing:${w.def}`} />;
  return (
    <DatabasePage page="weapons" crumb="archive.weapons">
      <Typography gutterBottom>
        {rich(
          intl.formatMessage(
            { id: "pages.database.weapons.uniqueLink" },
            {
              link: (text: ReactNode[]) => (
                <Link href="/database/gear/unique-weapons">{text}</Link>
              ),
            },
          ),
        )}
      </Typography>
      <QualityTable
        intl={intl}
        quality={props.quality}
        stats={WEAPON_QUALITY}
      />
      <PackSections
        intl={intl}
        items={[...props.weapons].sort(byTech)}
        packOf={(w) => w.pack}
        render={(weapons) => (
          <>
            {weapons.some((w) => w.ranged) ? (
              <>
                <Typography variant="h6" component="h3" gutterBottom>
                  {intl.formatMessage({ id: "pages.database.weapons.ranged" })}
                </Typography>
                <TableContainer sx={{ mb: 3 }}>
                  <Table size="small">
                    <Head
                      intl={intl}
                      ids={[
                        "name",
                        "damage",
                        "pierce",
                        "range",
                        "dps",
                        "accuracy",
                      ]}
                      prefix="pages.database.weapons.head"
                    />
                    <TableBody>
                      {weapons
                        .filter((w) => w.ranged)
                        .map((w) => (
                          <TableRow key={w.def} id={w.def}>
                            <TableCell>{name(w)}</TableCell>
                            <TableCell>
                              {n(w.ranged!.damage, 0)}
                              {w.ranged!.burst > 1
                                ? ` × ${w.ranged!.burst}`
                                : null}
                            </TableCell>
                            <TableCell>{pct(w.ranged!.pierce)}</TableCell>
                            <TableCell>{n(w.ranged!.range)}</TableCell>
                            <TableCell>{n(w.ranged!.dps)}</TableCell>
                            <TableCell>
                              {w
                                .ranged!.accuracy.map((a) => pct(a))
                                .join(" / ")}
                            </TableCell>
                            <ObtainCell
                              scope={scope}
                              ids={[`thing:${w.def}`]}
                              row={recipeOf(props.book, w.def)}
                            />
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            ) : null}
            {weapons.some((w) => w.melee) ? (
              <>
                <Typography variant="h6" component="h3" gutterBottom>
                  {intl.formatMessage({ id: "pages.database.weapons.melee" })}
                </Typography>
                <TableContainer sx={{ mb: 3 }}>
                  <Table size="small">
                    <Head
                      intl={intl}
                      ids={["name", "hit", "dpsMelee"]}
                      prefix="pages.database.weapons.head"
                    />
                    <TableBody>
                      {weapons
                        .filter((w) => w.melee)
                        .map((w) => (
                          <TableRow key={w.def} id={w.def}>
                            <TableCell>{name(w)}</TableCell>
                            <TableCell>
                              {intl.formatMessage(
                                { id: "pages.database.weapons.hit" },
                                {
                                  power: w.melee!.power,
                                  cooldown: n(w.melee!.cooldown),
                                  kind: w.melee!.kind.toLowerCase(),
                                },
                              )}
                            </TableCell>
                            <TableCell>
                              {w.melee!.dps === w.melee!.dpsMax
                                ? n(w.melee!.dps)
                                : `${n(w.melee!.dps)}–${n(w.melee!.dpsMax)}`}
                            </TableCell>
                            <ObtainCell
                              scope={scope}
                              ids={[`thing:${w.def}`]}
                              row={recipeOf(props.book, w.def)}
                            />
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            ) : null}
          </>
        )}
      />
    </DatabasePage>
  );
}
