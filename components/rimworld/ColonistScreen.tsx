"use client";

import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Close from "@mui/icons-material/Close";
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ALL_DLC, DLCS } from "@/lib/rimworld/settings";
import {
  APPAREL,
  BODY,
  CAPACITIES,
  type Colonist,
  DAMAGE_KINDS,
  type DamageKind,
  MULTI_SLOTS,
  NORMAL,
  QUALITIES,
  SKILLS,
  SLOTS,
  STUFFS,
  type Skill,
  TRAITS,
  WEAPONS,
  type Worn,
  apparelOf,
  armourByPart,
  capacities,
  clash,
  comfort,
  coversGroup,
  marketValue,
  melee,
  meleeDodge,
  moveSpeed,
  overallArmour,
  pain,
  partByRecipe,
  partsFor,
  ranged,
  shootingAccuracy,
  traitKey,
  weaponOf,
  workFactors,
} from "@/lib/rimworld/doll";

// Where each slot's chip sits on the doll, in percent of its box: the pawn
// faces the reader, so his left side is on the reader's right (our layout).
const POSITIONS: Record<string, [number, number]> = {
  Brain: [50, 3],
  "Eye:0": [62, 9],
  "Eye:1": [38, 9],
  "Ear:0": [74, 13],
  "Ear:1": [26, 13],
  Nose: [50, 13],
  Jaw: [50, 17.5],
  Tongue: [50, 21.5],
  "Shoulder:0": [76, 27],
  "Shoulder:1": [24, 27],
  "Arm:0": [86, 36],
  "Arm:1": [14, 36],
  "Hand:0": [90, 50],
  "Hand:1": [10, 50],
  Heart: [57, 30],
  "Lung:0": [62, 35],
  "Lung:1": [38, 35],
  Stomach: [50, 41],
  "Kidney:0": [62, 46],
  "Kidney:1": [38, 46],
  Spine: [43, 30],
  Torso: [50, 51],
  "Leg:0": [62, 68],
  "Leg:1": [38, 68],
  "Foot:0": [64, 93],
  "Foot:1": [36, 93],
};
// The clothes' chips on the doll: a slot by the body groups its pieces cover.
const CLOTHES: { id: string; groups: string[]; at: [number, number] }[] = [
  {
    id: "head",
    groups: ["UpperHead", "FullHead", "Eyes", "Mouth"],
    at: [16, 5],
  },
  { id: "body", groups: ["Torso", "Shoulders", "Arms", "Neck"], at: [16, 58] },
  { id: "legs", groups: ["Legs"], at: [84, 80] },
  { id: "belt", groups: ["Waist"], at: [84, 58] },
];
// The doll's regions drawn as shapes, each the body parts it holds; armour
// colours them by the damage left of a hit (our own drawing).
type Region = { id: string; d: string; parts: number[] };
const subtree = (i: number): number[] => [
  i,
  ...BODY.flatMap((p, j) => (p.parent === i ? subtree(j) : [])),
];
const without = (a: number[], b: number[]) => a.filter((i) => !b.includes(i));
const at = (def: string, nth = 0) =>
  BODY.map((p, i) => (p.def === def ? i : -1)).filter((i) => i >= 0)[nth];
const REGIONS: Region[] = [
  { id: "head", d: "M150 18 a42 46 0 1 0 0.1 0 Z", parts: subtree(at("Head")) },
  { id: "neck", d: "M136 106 h28 v18 h-28 Z", parts: [at("Neck")] },
  {
    id: "torso",
    d: "M104 124 h92 l8 150 h-108 Z",
    parts: without(subtree(at("Torso")), [
      ...subtree(at("Neck")),
      ...subtree(at("Shoulder")),
      ...subtree(at("Shoulder", 1)),
      ...subtree(at("Leg")),
      ...subtree(at("Leg", 1)),
    ]),
  },
  ...[0, 1].flatMap((side) => {
    const sx = side === 0 ? 1 : -1;
    const x = (v: number) => 150 + sx * v;
    const shoulder = at("Shoulder", side);
    const arm = at("Arm", side);
    const hand = at("Hand", side);
    const leg = at("Leg", side);
    const foot = at("Foot", side);
    return [
      {
        id: `shoulder${side}`,
        d: `M${x(46)} 124 L${x(74)} 130 L${x(76)} 160 L${x(50)} 160 Z`,
        parts: without(subtree(shoulder), subtree(arm)),
      },
      {
        id: `arm${side}`,
        d: `M${x(76)} 160 L${x(50)} 160 L${x(72)} 300 L${x(92)} 296 Z`,
        parts: without(subtree(arm), subtree(hand)),
      },
      {
        id: `hand${side}`,
        d: `M${x(72)} 300 L${x(92)} 296 L${x(98)} 336 L${x(76)} 340 Z`,
        parts: subtree(hand),
      },
      {
        id: `leg${side}`,
        d: `M${x(4)} 274 L${x(54)} 274 L${x(46)} 480 L${x(14)} 480 Z`,
        parts: without(subtree(leg), subtree(foot)),
      },
      {
        id: `foot${side}`,
        d: `M${x(14)} 480 L${x(46)} 480 L${x(56)} 506 L${x(12)} 506 Z`,
        parts: subtree(foot),
      },
    ];
  }),
];
// The doll's drawing box (our own size).
const DOLL_W = 300;
const DOLL_H = 520;
// Distances a ranged attack is shown at by default, the cap of the field (the
// longest weapon reach in the data is under this).
const DEFAULT_DISTANCE = 20;
const MAX_DISTANCE = 60;
// A starting colonist: an adult with every skill at 6 (our own choice).
const START_AGE = 30;
const START_SKILL = 6;
const MAX_SKILL = 20;
const MAX_AGE = 120;
// The attack the armour is shown against by default: a sharp hit piercing 16 %,
// an assault rifle bullet's (`Bullet_AssaultRifle`: 11 damage × 0.015).
const DEFAULT_PIERCE = 0.16;
// Starting gear (our own choice).
const START_WEAPON = "Gun_AssaultRifle";
const START_APPAREL = [
  "Apparel_AdvancedHelmet",
  "Apparel_FlakVest",
  "Apparel_BasicShirt",
  "Apparel_Pants",
];
// The material a piece starts in, by its stuff categories (our own choice).
const DEFAULT_STUFF: Record<string, string> = {
  Metallic: "Steel",
  Fabric: "Cloth",
  Leathery: "Leather_Plain",
  Woody: "WoodLog",
};
const stuffsFor = (categories: string[]) =>
  STUFFS.filter((s) => s.categories.some((c) => categories.includes(c)));
const defaultStuff = (categories: string[]) => {
  const preferred = categories
    .map((c) => DEFAULT_STUFF[c])
    .find((d) => STUFFS.some((s) => s.def === d));
  return preferred ?? stuffsFor(categories)[0]?.def ?? null;
};
const wornOf = (def: string, categories: string[]): Worn => ({
  def,
  stuff: categories.length ? defaultStuff(categories) : null,
  quality: NORMAL,
});

type Form = {
  age: number;
  skills: Record<Skill, number>;
  traits: string[];
  installed: Record<number, string[]>;
  apparel: Worn[];
  weapon: Worn | null;
  distance: number;
  targetMelee: number;
  kind: DamageKind;
  pierce: number;
  dlc: number;
};
const START: Form = {
  age: START_AGE,
  skills: Object.fromEntries(SKILLS.map((s) => [s, START_SKILL])) as Record<
    Skill,
    number
  >,
  traits: [],
  installed: {},
  apparel: START_APPAREL.map((d) => wornOf(d, apparelOf(d)?.stuff ?? [])),
  weapon: wornOf(START_WEAPON, weaponOf(START_WEAPON)?.stuff ?? []),
  distance: DEFAULT_DISTANCE,
  targetMelee: START_SKILL,
  kind: "Sharp",
  pierce: DEFAULT_PIERCE,
  dlc: ALL_DLC,
};

// Whether a thing of this pack is in the chosen DLC (Core always is).
const inDlc = (pack: string, mask: number) => {
  const i = DLCS.indexOf(pack.toLowerCase() as (typeof DLCS)[number]);
  return i < 0 || (mask & (1 << i)) !== 0;
};

// A slot's name on the doll where the game's part name misleads: whole-arm
// replacements go on the shoulder, and on the arm itself only the elbow blade.
const SLOT_NAMES: Record<string, string> = {
  Shoulder: "pages.doll.slots.arm",
  Arm: "pages.doll.slots.elbow",
};
const slotSide = (index: number) =>
  BODY[index].label?.startsWith("left") ? "left" : "right";

const slotKey = (index: number) => {
  const def = BODY[index].def;
  const same = SLOTS.filter((s) => s.def === def);
  return same.length > 1
    ? `${def}:${same.findIndex((s) => s.index === index)}`
    : def;
};
const percent = { style: "percent", maximumFractionDigits: 0 } as const;
const fixed1 = { maximumFractionDigits: 1 } as const;
const fixed2 = { maximumFractionDigits: 2 } as const;

function MaterialAndQuality({
  worn,
  categories,
  onChange,
}: {
  worn: Worn;
  categories: string[];
  onChange: (w: Worn) => void;
}) {
  const intl = useIntl();
  return (
    <Stack direction="row" spacing={1}>
      {categories.length ? (
        <TextField
          select
          size="small"
          label={intl.formatMessage({ id: "pages.doll.material" })}
          value={worn.stuff ?? ""}
          onChange={(e) => onChange({ ...worn, stuff: e.target.value })}
          sx={{ minWidth: 140 }}
        >
          {stuffsFor(categories).map((s) => (
            <MenuItem key={s.def} value={s.def}>
              {s.label}
            </MenuItem>
          ))}
        </TextField>
      ) : null}
      <TextField
        select
        size="small"
        label={intl.formatMessage({ id: "pages.doll.quality" })}
        value={worn.quality}
        onChange={(e) => onChange({ ...worn, quality: Number(e.target.value) })}
        sx={{ minWidth: 130 }}
      >
        {QUALITIES.map((q, i) => (
          <MenuItem key={q} value={i}>
            <FormattedMessage id={`pages.doll.qualities.${q}`} />
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}

export function ColonistScreen() {
  const intl = useIntl();
  const { control, setValue } = useForm<Form>({ defaultValues: START });
  const form = useWatch({ control }) as Form;
  const [slot, setSlot] = useState<number | null>(null);
  const [clothes, setClothes] = useState<string | null>(null);

  const colonist: Colonist = form;
  const report = useMemo(() => {
    const caps = capacities(colonist);
    const dodge = meleeDodge(
      { ...colonist, skills: { ...colonist.skills, Melee: form.targetMelee } },
      caps,
    );
    return {
      caps,
      value: marketValue(colonist, caps),
      speed: moveSpeed(colonist, caps),
      work: workFactors(colonist, caps),
      shooting: shootingAccuracy(colonist, caps),
      ranged: ranged(colonist, form.distance, caps),
      melee: melee(colonist, dodge, caps),
      dodge: meleeDodge(colonist, caps),
      targetDodge: dodge,
      armour: armourByPart(colonist, form.kind, form.pierce),
      overall: DAMAGE_KINDS.map((k) => overallArmour(colonist, k)),
      comfort: comfort(colonist),
      pain: pain(colonist),
    };
  }, [colonist, form.distance, form.targetMelee, form.kind, form.pierce]);

  const regionLeft = (parts: number[]) => {
    const rows = report.armour.filter((r) => parts.includes(r.index));
    const share = rows.reduce((s, r) => s + r.ranged, 0);
    return share > 0
      ? rows.reduce((s, r) => s + r.ranged * r.left, 0) / share
      : 1;
  };
  const installed = (index: number) => form.installed[index] ?? [];
  const setInstalled = (index: number, recipes: string[]) =>
    setValue("installed", { ...form.installed, [index]: recipes });
  const wearing = (groups: string[]) =>
    form.apparel.filter((w) => {
      const a = apparelOf(w.def);
      return a && coversGroup(a, groups);
    });
  const wear = (def: string) => {
    const a = apparelOf(def);
    if (!a) return;
    const kept = form.apparel.filter((w) => {
      const b = apparelOf(w.def);
      return b && !clash(a, b);
    });
    setValue("apparel", [...kept, wornOf(def, a.stuff)]);
  };
  const updateWorn = (def: string, w: Worn) =>
    setValue(
      "apparel",
      form.apparel.map((x) => (x.def === def ? w : x)),
    );
  const takeOff = (def: string) =>
    setValue(
      "apparel",
      form.apparel.filter((x) => x.def !== def),
    );
  const slotParts = (def: string) =>
    partsFor(def).filter((p) => inDlc(p.pack, form.dlc));
  // A change of DLC takes off what the unticked DLC hold.
  const setDlc = (mask: number) => {
    setValue("dlc", mask);
    setValue(
      "installed",
      Object.fromEntries(
        Object.entries(form.installed).map(([at, recipes]) => [
          at,
          recipes.filter((r) => inDlc(partByRecipe(r)?.pack ?? "Core", mask)),
        ]),
      ),
    );
    setValue(
      "apparel",
      form.apparel.filter((w) => inDlc(apparelOf(w.def)?.pack ?? "Core", mask)),
    );
    if (form.weapon && !inDlc(weaponOf(form.weapon.def)?.pack ?? "Core", mask))
      setValue("weapon", null);
    setValue(
      "traits",
      form.traits.filter((k) =>
        inDlc(TRAITS.find((t) => traitKey(t) === k)?.pack ?? "Core", mask),
      ),
    );
  };
  const slotName = (index: number) => {
    const id = SLOT_NAMES[BODY[index].def];
    return id
      ? intl.formatMessage({ id }, { side: slotSide(index) })
      : (BODY[index].label ?? BODY[index].def);
  };
  const weapon = form.weapon && weaponOf(form.weapon.def);
  const slotOpen = slot === null ? null : BODY[slot];
  const clothesOpen = CLOTHES.find((c) => c.id === clothes);

  return (
    <>
      <ArchiveBar />
      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Typography variant="h5" component="h1">
          <FormattedMessage id="pages.doll.title" />
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          <FormattedMessage id="pages.doll.lead" />
        </Typography>
        <Box
          sx={{
            mt: 2,
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "minmax(300px, 380px) 1fr" },
          }}
        >
          <Box>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                aspectRatio: `${DOLL_W} / ${DOLL_H}`,
              }}
            >
              <svg
                viewBox={`0 0 ${DOLL_W} ${DOLL_H}`}
                width="100%"
                height="100%"
                role="img"
                aria-label={intl.formatMessage({ id: "pages.doll.dollLabel" })}
              >
                {REGIONS.map((r) => {
                  const left = regionLeft(r.parts);
                  return (
                    <path
                      key={r.id}
                      d={r.d}
                      fill={`hsl(${Math.round(120 * (1 - left))}, 55%, 72%)`}
                      stroke="currentColor"
                      strokeOpacity={0.35}
                    />
                  );
                })}
              </svg>
              {SLOTS.map((s) => {
                const pos = POSITIONS[slotKey(s.index)];
                if (!pos) return null;
                const items = installed(s.index)
                  .map((r) => partByRecipe(r)?.label)
                  .filter(Boolean);
                return (
                  <Chip
                    key={s.index}
                    size="small"
                    label={items.length ? items.join(", ") : slotName(s.index)}
                    color={items.length ? "primary" : "default"}
                    variant={items.length ? "filled" : "outlined"}
                    onClick={() => setSlot(s.index)}
                    sx={{
                      position: "absolute",
                      left: `${pos[0]}%`,
                      top: `${pos[1]}%`,
                      transform: "translate(-50%, -50%)",
                      maxWidth: 130,
                      bgcolor: items.length ? undefined : "background.paper",
                    }}
                  />
                );
              })}
              {CLOTHES.map((c) => {
                const on = wearing(c.groups);
                return (
                  <Chip
                    key={c.id}
                    size="small"
                    color={on.length ? "secondary" : "default"}
                    variant={on.length ? "filled" : "outlined"}
                    label={
                      on.length
                        ? on.map((w) => apparelOf(w.def)?.label).join(", ")
                        : intl.formatMessage({
                            id: `pages.doll.clothes.${c.id}`,
                          })
                    }
                    onClick={() => setClothes(c.id)}
                    sx={{
                      position: "absolute",
                      left: `${c.at[0]}%`,
                      top: `${c.at[1]}%`,
                      transform: "translate(-50%, -50%)",
                      maxWidth: 150,
                      bgcolor: on.length ? undefined : "background.paper",
                    }}
                  />
                );
              })}
            </Box>
            <Typography variant="caption" color="text.secondary" component="p">
              <FormattedMessage id="pages.doll.colours" />
            </Typography>
          </Box>

          <Stack spacing={3}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="age"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    size="small"
                    label={intl.formatMessage({ id: "pages.doll.age" })}
                    slotProps={{ htmlInput: { min: 0, max: MAX_AGE } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    sx={{ width: 110 }}
                  />
                )}
              />
              <TextField
                id="doll-dlc"
                select
                size="small"
                sx={{ minWidth: 170, flexShrink: 0 }}
                label={intl.formatMessage({ id: "settings.dlc" })}
                value={DLCS.filter((_, i) => form.dlc & (1 << i))}
                onChange={(event) => {
                  const value = event.target.value as unknown as string[];
                  setDlc(
                    DLCS.reduce(
                      (mask, d, i) =>
                        value.includes(d) ? mask | (1 << i) : mask,
                      0,
                    ),
                  );
                }}
                slotProps={{
                  select: {
                    multiple: true,
                    renderValue: () => {
                      const chosen = DLCS.filter((_, i) => form.dlc & (1 << i));
                      return chosen.length === 0
                        ? intl.formatMessage({ id: "settings.dlcNone" })
                        : intl.formatList(
                            chosen.map((d) =>
                              intl.formatMessage({ id: `settings.dlcs.${d}` }),
                            ),
                          );
                    },
                  },
                }}
              >
                {DLCS.map((d, i) => (
                  <MenuItem key={d} value={d}>
                    <Checkbox
                      size="small"
                      checked={(form.dlc & (1 << i)) !== 0}
                    />
                    <ListItemText
                      primary={intl.formatMessage({ id: `settings.dlcs.${d}` })}
                    />
                  </MenuItem>
                ))}
              </TextField>
              <Controller
                name="traits"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    multiple
                    size="small"
                    options={TRAITS.filter((t) => inDlc(t.pack, form.dlc)).map(
                      traitKey,
                    )}
                    value={field.value}
                    onChange={(_e, v) => field.onChange(v)}
                    getOptionLabel={(k) =>
                      TRAITS.find((t) => traitKey(t) === k)?.label ?? k
                    }
                    renderInput={(p) => (
                      <TextField
                        {...p}
                        label={intl.formatMessage({ id: "pages.doll.traits" })}
                      />
                    )}
                    sx={{ flex: 1 }}
                  />
                )}
              />
            </Stack>
            <Box
              sx={{
                display: "grid",
                gap: 1,
                gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
              }}
            >
              {SKILLS.map((s) => (
                <Controller
                  key={s}
                  name={`skills.${s}`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      size="small"
                      label={intl.formatMessage({
                        id: `pages.doll.skills.${s}`,
                      })}
                      slotProps={{ htmlInput: { min: 0, max: MAX_SKILL } }}
                      onChange={(e) =>
                        field.onChange(
                          Math.min(
                            Math.max(Number(e.target.value), 0),
                            MAX_SKILL,
                          ),
                        )
                      }
                    />
                  )}
                />
              ))}
            </Box>
            <Stack spacing={1}>
              <Autocomplete
                size="small"
                options={WEAPONS.filter((w) => inDlc(w.pack, form.dlc)).map(
                  (w) => w.def,
                )}
                value={form.weapon?.def ?? null}
                onChange={(_e, v) =>
                  setValue(
                    "weapon",
                    v ? wornOf(v, weaponOf(v)?.stuff ?? []) : null,
                  )
                }
                getOptionLabel={(d) => weaponOf(d)?.label ?? d}
                renderInput={(p) => (
                  <TextField
                    {...p}
                    label={intl.formatMessage({ id: "pages.doll.weapon" })}
                  />
                )}
              />
              {form.weapon && weapon ? (
                <MaterialAndQuality
                  worn={form.weapon}
                  categories={weapon.stuff}
                  onChange={(w) => setValue("weapon", w)}
                />
              ) : null}
            </Stack>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" component="h2" gutterBottom>
                <FormattedMessage id="pages.doll.report" />
              </Typography>
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.value" />
                    </TableCell>
                    <TableCell>
                      <b>
                        <FormattedNumber value={report.value.total} />
                      </b>{" "}
                      <Typography variant="caption" color="text.secondary">
                        <FormattedMessage
                          id="pages.doll.valueParts"
                          values={{
                            skills: intl.formatNumber(
                              report.value.skills,
                              fixed2,
                            ),
                            body: intl.formatNumber(
                              report.value.capacities,
                              fixed2,
                            ),
                            traits: intl.formatNumber(
                              report.value.traits,
                              fixed2,
                            ),
                            beauty: intl.formatNumber(
                              report.value.beauty,
                              fixed1,
                            ),
                            implants: intl.formatNumber(report.value.implants),
                            age: intl.formatNumber(report.value.age, fixed2),
                          }}
                        />
                      </Typography>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.ranged" />
                    </TableCell>
                    <TableCell>
                      {report.ranged ? (
                        <FormattedMessage
                          id="pages.doll.rangedLine"
                          values={{
                            damage: report.ranged.damage,
                            pierce: intl.formatNumber(
                              report.ranged.pierce,
                              percent,
                            ),
                            hit: intl.formatNumber(report.ranged.hit, percent),
                            dps: intl.formatNumber(report.ranged.dps, fixed1),
                            distance: form.distance,
                          }}
                        />
                      ) : (
                        <FormattedMessage id="pages.doll.noRanged" />
                      )}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.melee" />
                    </TableCell>
                    <TableCell>
                      <FormattedMessage
                        id="pages.doll.meleeLine"
                        values={{
                          damage: intl.formatNumber(
                            report.melee.damage,
                            fixed1,
                          ),
                          cooldown: intl.formatNumber(
                            report.melee.cooldown,
                            fixed2,
                          ),
                          hit: intl.formatNumber(report.melee.hit, percent),
                          dodge: intl.formatNumber(report.targetDodge, percent),
                          dps: intl.formatNumber(report.melee.dps, fixed1),
                        }}
                      />
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        component="div"
                      >
                        <FormattedMessage
                          id="pages.doll.attacks"
                          values={{
                            list: intl.formatList(
                              report.melee.attacks
                                .filter((a) => a.share > 0)
                                .map((a) =>
                                  intl.formatMessage(
                                    { id: "pages.doll.attack" },
                                    {
                                      label: a.label,
                                      damage: intl.formatNumber(
                                        a.damage,
                                        fixed1,
                                      ),
                                      share: intl.formatNumber(
                                        a.share,
                                        percent,
                                      ),
                                    },
                                  ),
                                ),
                            ),
                            never: intl.formatList(
                              report.melee.attacks
                                .filter((a) => a.share === 0)
                                .map((a) => a.label),
                            ),
                          }}
                        />
                      </Typography>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.accuracy" />
                    </TableCell>
                    <TableCell>
                      <FormattedMessage
                        id="pages.doll.accuracyLine"
                        values={{
                          shooting: intl.formatNumber(report.shooting, {
                            style: "percent",
                            maximumFractionDigits: 1,
                          }),
                          dodge: intl.formatNumber(report.dodge, percent),
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.armour" />
                    </TableCell>
                    <TableCell>
                      {DAMAGE_KINDS.map((k, i) => (
                        <span key={k}>
                          {i ? " · " : ""}
                          <FormattedMessage id={`pages.doll.kinds.${k}`} />{" "}
                          <FormattedNumber
                            value={report.overall[i]}
                            {...percent}
                          />
                        </span>
                      ))}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.speed" />
                    </TableCell>
                    <TableCell>
                      <FormattedMessage
                        id="pages.doll.speedLine"
                        values={{
                          speed: intl.formatNumber(report.speed, fixed2),
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.comfort" />
                    </TableCell>
                    <TableCell>
                      <FormattedMessage
                        id="pages.doll.comfortLine"
                        values={{
                          min: intl.formatNumber(report.comfort[0], {
                            maximumFractionDigits: 0,
                          }),
                          max: intl.formatNumber(report.comfort[1], {
                            maximumFractionDigits: 0,
                          }),
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <FormattedMessage id="pages.doll.pain" />
                    </TableCell>
                    <TableCell>
                      <FormattedMessage
                        id="pages.doll.painLine"
                        values={{
                          threshold: intl.formatNumber(
                            report.pain.threshold,
                            percent,
                          ),
                          felt: intl.formatNumber(report.pain.factor, percent),
                        }}
                      />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Paper>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="distance"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    size="small"
                    label={intl.formatMessage({ id: "pages.doll.distance" })}
                    slotProps={{ htmlInput: { min: 1, max: MAX_DISTANCE } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                )}
              />
              <Controller
                name="targetMelee"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    size="small"
                    label={intl.formatMessage({ id: "pages.doll.targetMelee" })}
                    slotProps={{ htmlInput: { min: 0, max: MAX_SKILL } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                )}
              />
              <Controller
                name="kind"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    size="small"
                    label={intl.formatMessage({ id: "pages.doll.hitKind" })}
                    sx={{ minWidth: 120 }}
                  >
                    {DAMAGE_KINDS.map((k) => (
                      <MenuItem key={k} value={k}>
                        <FormattedMessage id={`pages.doll.kinds.${k}`} />
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <Controller
                name="pierce"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    size="small"
                    label={intl.formatMessage({ id: "pages.doll.pierce" })}
                    slotProps={{ htmlInput: { min: 0, max: 2, step: 0.01 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                )}
              />
            </Stack>

            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              }}
            >
              <Table size="small">
                <TableBody>
                  {CAPACITIES.map((cap) => (
                    <TableRow key={cap}>
                      <TableCell>
                        <FormattedMessage id={`pages.doll.capacities.${cap}`} />
                      </TableCell>
                      <TableCell align="right">
                        <FormattedNumber
                          value={report.caps[cap]}
                          {...percent}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Table size="small">
                <TableBody>
                  {report.work.map((w) => (
                    <TableRow key={w.stat}>
                      <TableCell>
                        <FormattedMessage id={`pages.doll.work.${w.stat}`} />
                      </TableCell>
                      <TableCell align="right">
                        ×<FormattedNumber value={w.factor} {...fixed2} />
                        {w.offset ? (
                          <>
                            {" "}
                            <FormattedNumber
                              value={w.offset}
                              signDisplay="exceptZero"
                              {...fixed2}
                            />
                          </>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            <Typography variant="body2" color="text.secondary">
              <FormattedMessage id="pages.doll.note" />
            </Typography>
          </Stack>
        </Box>
      </Container>

      <Dialog open={slotOpen !== null} onClose={() => setSlot(null)} fullWidth>
        {slotOpen && slot !== null ? (
          <>
            <DialogTitle>{slotName(slot)}</DialogTitle>
            <DialogContent>
              {MULTI_SLOTS.has(slotOpen.def) ? (
                <Stack>
                  {slotParts(slotOpen.def).map((p) => (
                    <FormControlLabel
                      key={p.recipe}
                      control={
                        <Checkbox
                          checked={installed(slot).includes(p.recipe)}
                          onChange={(e) =>
                            setInstalled(
                              slot,
                              e.target.checked
                                ? [...installed(slot), p.recipe]
                                : installed(slot).filter((r) => r !== p.recipe),
                            )
                          }
                        />
                      }
                      label={`${p.label} (${p.pack})`}
                    />
                  ))}
                </Stack>
              ) : (
                <List dense>
                  <ListItemButton
                    selected={!installed(slot).length}
                    onClick={() => {
                      setInstalled(slot, []);
                      setSlot(null);
                    }}
                  >
                    <ListItemText
                      primary={intl.formatMessage({ id: "pages.doll.natural" })}
                    />
                  </ListItemButton>
                  {slotParts(slotOpen.def).map((p) => (
                    <ListItemButton
                      key={p.recipe}
                      selected={installed(slot).includes(p.recipe)}
                      onClick={() => {
                        setInstalled(slot, [p.recipe]);
                        setSlot(null);
                      }}
                    >
                      <ListItemText
                        primary={p.label}
                        secondary={intl.formatMessage(
                          { id: "pages.doll.partLine" },
                          {
                            pack: p.pack,
                            efficiency: p.efficiency ?? 1,
                            value: p.value ?? 0,
                          },
                        )}
                      />
                    </ListItemButton>
                  ))}
                </List>
              )}
            </DialogContent>
          </>
        ) : null}
      </Dialog>

      <Dialog open={!!clothesOpen} onClose={() => setClothes(null)} fullWidth>
        {clothesOpen ? (
          <>
            <DialogTitle>
              <FormattedMessage id={`pages.doll.clothes.${clothesOpen.id}`} />
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ pt: 1 }}>
                {wearing(clothesOpen.groups).map((w) => {
                  const a = apparelOf(w.def);
                  return (
                    <Stack key={w.def} spacing={1}>
                      <Stack direction="row" sx={{ alignItems: "center" }}>
                        <Typography sx={{ flex: 1 }}>{a?.label}</Typography>
                        <IconButton
                          size="small"
                          aria-label={intl.formatMessage({
                            id: "pages.doll.takeOff",
                          })}
                          onClick={() => takeOff(w.def)}
                        >
                          <Close fontSize="small" />
                        </IconButton>
                      </Stack>
                      <MaterialAndQuality
                        worn={w}
                        categories={a?.stuff ?? []}
                        onChange={(x) => updateWorn(w.def, x)}
                      />
                    </Stack>
                  );
                })}
                <Autocomplete
                  size="small"
                  options={APPAREL.filter(
                    (a) =>
                      inDlc(a.pack, form.dlc) &&
                      coversGroup(a, clothesOpen.groups),
                  ).map((a) => a.def)}
                  value={null}
                  onChange={(_e, v) => v && wear(v)}
                  getOptionLabel={(d) => apparelOf(d)?.label ?? d}
                  renderInput={(p) => (
                    <TextField
                      {...p}
                      label={intl.formatMessage({ id: "pages.doll.wear" })}
                    />
                  )}
                />
                <Button onClick={() => setClothes(null)}>
                  <FormattedMessage id="pages.doll.done" />
                </Button>
              </Stack>
            </DialogContent>
          </>
        ) : null}
      </Dialog>
    </>
  );
}
