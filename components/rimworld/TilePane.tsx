"use client";

import { type ReactNode, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";

import {
  DAYS_PER_TWELFTH,
  DEGREES_PER_HOUR,
  GROWING_MAX,
  GROWING_MIN,
  isWater,
  type Tile,
} from "@/components/rimworld/TileDetails";
import { growingRanges, TWELFTHS } from "@/lib/rimworld/growing";
import { DEV_MAP_SIZES, MAP_SIZES, SEASONS } from "@/lib/rimworld/settings";

// The card's colours: a dark glass panel over the globe's space, as the
// game's own inspector sits dark over its world map (our own choice).
export const CARD = {
  bg: "rgba(18, 22, 28, 0.9)",
  line: "rgba(255, 255, 255, 0.12)",
  text: "#ece9e2",
  muted: "rgba(236, 233, 226, 0.62)",
  pollution: "#9aa13a",
};
export const CARD_WIDTH = 300;
// The Terrain and Planet tabs open above the pane, as the game's do (its
// windows are 440 and 400 wide; ours fit a phone).
const TAB_WIDTH = 380;
const TAB_MAX_HEIGHT = 380;

// One labelled row of a card.
export function CardRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "120px 1fr",
        gap: 1,
        py: 0.5,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: CARD.muted,
          textTransform: "uppercase",
          letterSpacing: 0.6,
        }}
      >
        {label}
      </Typography>
      <Typography variant="body2" sx={{ color: CARD.text }}>
        {children}
      </Typography>
    </Box>
  );
}

// The game's `LabelCap`: the first letter capital.
const CAP = { "&::first-letter": { textTransform: "uppercase" } };
// A def's text as the game's XML holds it: `\n` for a line break.
const lines = (s: string) => s.replaceAll("\\n", "\n");

// `GenWorld.GetPollutionDescription`'s steps.
const POLLUTION_LIGHT = 0.333;
const POLLUTION_MODERATE = 0.666;
// The game's year, for `diseaseMtbDays`.
const DAYS_PER_YEAR = 60;
// The movement difficulty winter adds at most (`WorldPathGrid`).
const WINTER_MOVEMENT = 2;
// The road kinds in the game's priority order, lowest first.
const ROAD_PRIORITY = [
  "DirtPath",
  "DirtRoad",
  "StoneRoad",
  "AncientAsphaltRoad",
  "AncientAsphaltHighway",
];

type Rows = string[][];
const ofKind = (rows: Rows, kind: string) => rows.filter((r) => r[0] === kind);

function Rule() {
  return <Box sx={{ borderTop: `1px solid ${CARD.line}`, my: 0.75 }} />;
}

// What the generator gives for a tile (`globeTileFeatures`) and the tile's
// own fields, as the game's world inspector shows them
// (`WorldInspectPane`): the pane, and its Terrain and Planet tabs.
export function TilePane({
  tile,
  rows,
  size,
  seed,
  coverage,
  season,
}: {
  tile: Tile;
  rows: Rows;
  // The map side chosen in the settings.
  size: number;
  seed: string;
  coverage: number;
  // The starting season chosen in the settings (`SEASONS`): the game's "now"
  // before a game starts is that season's first morning on this tile.
  season: string;
}) {
  const intl = useIntl();
  const [tab, setTab] = useState<"terrain" | "planet" | null>(null);
  const one = (kind: string) => ofKind(rows, kind)[0];
  const settlement = one("settlement");
  const landmark = one("landmark");
  const biome = one("biome");
  const movement = one("movement");
  const forage = one("forage");
  const disease = one("disease");
  const river = one("river");
  const pollution = one("pollution");
  const nearby = one("nearby");
  const world = one("world");
  const mutators = ofKind(rows, "mutator");
  const roads = ofKind(rows, "road").map((r) => r[1]);
  const bestRoad = [...roads].sort(
    (a, b) => ROAD_PRIORITY.indexOf(b) - ROAD_PRIORITY.indexOf(a),
  )[0];
  const geysers = one("geysers")?.[1].split(",").map(Number)[
    [...MAP_SIZES, ...DEV_MAP_SIZES].indexOf(size)
  ];
  const water = isWater(tile);
  const biomeName =
    biome?.[1] ??
    intl.formatMessage({ id: `pages.globe.classes.${tile.biome}` });
  const title = settlement?.[1] ?? landmark?.[1] ?? biomeName;
  const number = (v: number, digits: number) =>
    intl.formatNumber(v, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const t = (id: string, values?: Record<string, ReactNode>) => (
    <FormattedMessage id={`pages.globe.pane.${id}`} values={values} />
  );
  const label = (id: string) =>
    intl.formatMessage({ id: `pages.globe.pane.${id}` });
  const road = (def: string) =>
    intl.formatMessage({ id: `pages.globe.roadKinds.${def}` });
  const pollutionValue = pollution ? Number(pollution[1]) : 0;
  const pollutionStep =
    pollutionValue <= 0
      ? "none"
      : pollutionValue <= POLLUTION_LIGHT
        ? "light"
        : pollutionValue <= POLLUTION_MODERATE
          ? "moderate"
          : "extreme";
  const coordinates = t("coordinates", {
    lat: number(Math.abs(tile.lat), 2),
    ns: tile.lat < 0 ? "S" : "N",
    lon: number(Math.abs(tile.lon), 2),
    ew: tile.lon < 0 ? "W" : "E",
  });
  const avgTemp = (
    <FormattedMessage
      id="pages.globe.avgTempValue"
      values={{
        avg: number(tile.temperature, 1),
        min: number(tile.min, 0),
        max: number(tile.max, 0),
      }}
    />
  );
  // The generator's lines for the game's start on this tile, one a choice of
  // starting season in `SEASONS`' order: the movement difficulty with that
  // day's winter, and whether animals can graze.
  const now = ofKind(rows, "now").find(
    (r) => r[1] === String(SEASONS.indexOf(season)),
  );
  const movementNow = now?.[2] || movement?.[1];
  const movementValue = movementNow
    ? number(Number(movementNow), 1).replace(/[.,]0$/, "")
    : null;
  // The Terrain tab's note: winter can slow this tile, and it does not now.
  const winterNote = movement?.[4] === "1" && movementNow === movement[1];
  const growing = tile.twelfths
    .map((v, i) => (v >= GROWING_MIN && v <= GROWING_MAX ? i : -1))
    .filter((i) => i >= 0);
  const date = (twelfth: number) =>
    t("date", {
      day: (twelfth % 3) * DAYS_PER_TWELFTH + 1,
      quadrum: intl.formatMessage({
        id: `pages.globe.quadrum.${Math.floor(twelfth / 3)}`,
      }),
    });
  const growingLabel =
    growing.length === 0 ? (
      t("growingNever")
    ) : growing.length === TWELFTHS ? (
      t("growingYear")
    ) : (
      <>
        {t("growingDays", { days: growing.length * DAYS_PER_TWELFTH })}
        {" ("}
        {growingRanges(growing).map(([a, b], i) => (
          <span key={a}>
            {i ? ", " : null}
            {date(a)}
            {" - "}
            {date(b)}
          </span>
        ))}
        {")"}
      </>
    );
  const zone = Math.round(tile.lon / DEGREES_PER_HOUR);

  const terrain = (
    <>
      <Typography
        variant="body2"
        sx={{ color: CARD.text, whiteSpace: "pre-line" }}
      >
        {biome ? lines(biome[2]) : null}
      </Typography>
      <Rule />
      {water ? null : (
        <CardRow label={label("terrain")}>
          <FormattedMessage id={`pages.globe.hills.${tile.hills}`} />
        </CardRow>
      )}
      {roads.length > 0 ? (
        <CardRow label={label("road")}>
          <Box component="span" sx={{ display: "block", ...CAP }}>
            {intl.formatList(roads.map(road))}
          </Box>
        </CardRow>
      ) : null}
      {river ? (
        <CardRow label={label("river")}>{t(`rivers.${river[1]}`)}</CardRow>
      ) : null}
      {movementValue ? (
        <CardRow label={label("movement")}>
          {movementValue}
          {winterNote ? (
            <Box component="span" sx={{ color: CARD.muted }}>
              {" ("}
              {t("winter", { offset: WINTER_MOVEMENT })}
              {")"}
            </Box>
          ) : null}
        </CardRow>
      ) : null}
      {biome?.[3] === "1" && tile.rocks.length > 0 ? (
        <CardRow label={label("stones")}>
          {intl.formatList(
            tile.rocks.map((r) =>
              intl.formatMessage({ id: `pages.globe.rocks.${r}` }),
            ),
          )}
        </CardRow>
      ) : null}
      <CardRow label={label("elevation")}>
        <FormattedMessage
          id="pages.globe.elevationValue"
          values={{ m: number(tile.elevation, 0) }}
        />
      </CardRow>
      {landmark ? (
        <CardRow label={label("landmark")}>
          {landmark[1]}
          <Box
            component="span"
            sx={{ display: "block", color: CARD.muted, whiteSpace: "pre-line" }}
          >
            {lines(landmark[3] ?? "")}
          </Box>
        </CardRow>
      ) : null}
      {mutators.length > 0 ? (
        <CardRow label={label("features")}>
          {mutators.map((m) => (
            <Box key={m[1]} component="span" sx={{ display: "block", mb: 0.5 }}>
              <Box component="span" sx={{ display: "block", ...CAP }}>
                {m[1]}
              </Box>
              <Box
                component="span"
                sx={{
                  display: "block",
                  color: CARD.muted,
                  whiteSpace: "pre-line",
                }}
              >
                {lines(m[2] ?? "")}
              </Box>
            </Box>
          ))}
        </CardRow>
      ) : null}
      <Rule />
      <CardRow label={label("avgTemp")}>{avgTemp}</CardRow>
      <CardRow label={label("growing")}>{growingLabel}</CardRow>
      <CardRow label={label("rainfall")}>
        <FormattedMessage
          id="pages.globe.rainfallValue"
          values={{ mm: number(tile.rainfall, 0) }}
        />
      </CardRow>
      {forage ? (
        <CardRow label={label("forage")}>
          {Number(forage[1]) > 0 && forage[2]
            ? t("forageValue", {
                share: intl.formatNumber(Number(forage[1]), {
                  style: "percent",
                }),
                food: forage[2],
              })
            : intl.formatNumber(0, { style: "percent" })}
        </CardRow>
      ) : null}
      {now ? (
        <CardRow label={label("graze")}>
          {t(now[3] === "1" ? "yes" : "no")}
        </CardRow>
      ) : null}
      {nearby ? (
        <>
          <Rule />
          <CardRow label={label("pollution")}>
            {intl.formatNumber(pollutionValue, { style: "percent" })}
          </CardRow>
          <CardRow label={label("nearby")}>
            {number(Number(nearby[1]), 2)}
            <Box component="span" sx={{ display: "block", color: CARD.muted }}>
              {nearby[2]
                ? t("smog", { days: number(Number(nearby[2]), 0) })
                : t("smogNever")}
            </Box>
          </CardRow>
        </>
      ) : null}
      <Rule />
      {disease ? (
        <CardRow label={label("disease")}>
          {t("diseaseValue", {
            count: number(DAYS_PER_YEAR / Number(disease[1]), 1),
          })}
        </CardRow>
      ) : null}
      <CardRow label={label("timeZone")}>
        {zone >= 0 ? `+${zone}` : zone}
      </CardRow>
    </>
  );

  const planet = (
    <>
      <Typography variant="h6" component="p" sx={{ color: CARD.text }}>
        {world?.[1] ?? null}
      </Typography>
      <CardRow label={label("seed")}>{seed}</CardRow>
      <CardRow label={label("coverage")}>
        {intl.formatNumber(coverage / 100, { style: "percent" })}
      </CardRow>
    </>
  );

  return (
    <Box
      sx={{
        position: "absolute",
        left: 12,
        bottom: 12,
        width: tab ? TAB_WIDTH : CARD_WIDTH,
        maxWidth: "calc(100% - 24px)",
        color: CARD.text,
      }}
    >
      {tab ? (
        <Box
          sx={{
            mb: 1,
            p: 1.5,
            maxHeight: TAB_MAX_HEIGHT,
            overflowY: "auto",
            bgcolor: CARD.bg,
            border: `1px solid ${CARD.line}`,
            borderRadius: 1.5,
            backdropFilter: "blur(6px)",
          }}
        >
          {tab === "terrain" ? (
            <>
              <Typography variant="h6" component="p" sx={{ color: CARD.text }}>
                {biomeName}
              </Typography>
              {terrain}
            </>
          ) : (
            planet
          )}
        </Box>
      ) : null}
      <Box
        sx={{
          bgcolor: CARD.bg,
          border: `1px solid ${CARD.line}`,
          borderRadius: 1.5,
          backdropFilter: "blur(6px)",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            px: 1.5,
            pt: 1,
            pb: 0.5,
            borderBottom: `1px solid ${CARD.line}`,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ color: CARD.text, lineHeight: 1.25 }}
            noWrap
          >
            {title}
          </Typography>
          <Typography variant="caption" sx={{ color: CARD.muted }} noWrap>
            {settlement?.[2] ?? (
              <FormattedMessage
                id="pages.globe.cell"
                values={{ id: tile.id }}
              />
            )}
          </Typography>
        </Box>
        <Box sx={{ px: 1.5, py: 0.75 }}>
          <Typography variant="body2" sx={{ color: CARD.text }}>
            {coordinates}
          </Typography>
          {water ? null : (
            <Typography variant="body2" sx={{ color: CARD.text }}>
              <FormattedMessage id={`pages.globe.hills.${tile.hills}`} />
            </Typography>
          )}
          {bestRoad ? (
            <Typography variant="body2" sx={{ color: CARD.text, ...CAP }}>
              {road(bestRoad)}
            </Typography>
          ) : null}
          {movementValue ? (
            <Typography variant="body2" sx={{ color: CARD.text }}>
              {label("movement")}: {movementValue}
            </Typography>
          ) : null}
          <Typography variant="body2" sx={{ color: CARD.text }}>
            {label("avgTemp")}: {avgTemp}
          </Typography>
          {pollutionValue > 0 ? (
            <Typography variant="body2" sx={{ color: CARD.text }}>
              {label("pollution")}: {t(`pollutionLevels.${pollutionStep}`)} (
              {intl.formatNumber(pollutionValue, { style: "percent" })})
            </Typography>
          ) : null}
          {mutators.length > 0 ? (
            <Typography variant="body2" sx={{ color: CARD.text, ...CAP }}>
              {label("features")}: {intl.formatList(mutators.map((m) => m[1]))}
            </Typography>
          ) : null}
          {geysers !== undefined && !water ? (
            <Typography variant="body2" sx={{ color: CARD.muted, mt: 0.5 }}>
              <FormattedMessage
                id="pages.globe.badge.geysersValue"
                values={{ count: geysers, side: size }}
              />
            </Typography>
          ) : null}
        </Box>
        <Stack direction="row" spacing={1} sx={{ px: 1.5, pb: 1 }}>
          {(["terrain", "planet"] as const).map((id) => (
            <Button
              key={id}
              size="small"
              variant={tab === id ? "contained" : "outlined"}
              onClick={() => setTab(tab === id ? null : id)}
            >
              {label(id === "terrain" ? "tabTerrain" : "tabPlanet")}
            </Button>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}
