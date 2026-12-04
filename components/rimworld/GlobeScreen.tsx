"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Link from "@/components/LocaleLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";
import { GlobeClient } from "@seed-archive/globe/client";
import Globe, {
  type GlobePoint,
  type GlobeProps,
} from "@seed-archive/globe/globe";
import { useGlobe } from "@seed-archive/globe/surface";
import { Toolbar } from "@seed-archive/globe/toolbar";
import { DayNight } from "@seed-archive/globe/day-night";
import { Cells, type CellsProps } from "@seed-archive/globe-cells/cells";
import { CellsClient } from "@seed-archive/globe-cells/client";
import { Clouds } from "@seed-archive/globe-atmosphere/clouds";
import { Glow } from "@seed-archive/globe-atmosphere/glow";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { GameMatch } from "@/components/rimworld/GameMatch";
import { GLOBE_LAYERS } from "@/lib/rimworld/map-status";
import {
  CARD,
  CARD_WIDTH,
  CardRow,
  TilePane,
} from "@/components/rimworld/TilePane";
import {
  DlcField,
  FactionsField,
  MapFields,
  WorldFields,
  WorldSliders,
} from "@/components/rimworld/SettingsFields";
import {
  isWater,
  readTile,
  type Tile,
  TileDetails,
} from "@/components/rimworld/TileDetails";
import { PALETTE, rgba } from "@/lib/rimworld/palette";
import { BASE_PATH } from "@/lib/site";
import {
  DEV_MAP_SIZES,
  generatorKey,
  MAP_SIZES,
  planetKey as planetKeyOf,
  readSettings,
  type Settings,
  settingsQuery,
  WASM_PATH,
} from "@/lib/rimworld/settings";

// The scene's background. Our own choice.
const SPACE = "#0e141b";
const GROUND_PALETTE = rgba(PALETTE);
// The picked tile, drawn over the ground: index 1 a strong red (our own
// choice).
const PICK_PALETTE = rgba([
  [0, 0, 0],
  [230, 40, 40],
]);
// The generator's depth layer (1 shallow .. 16 at 500 m and deeper, 0 on
// land): water darkens with depth, as in the game (the owner's screenshots,
// 2026-11-26). Black at up to this opacity on the deepest band (our own
// choice, by eye).
const DEPTH_LAYER = 2;
const DEPTH_BANDS = 16;
const DEPTH_MAX_ALPHA = 150;
const DEPTH_PALETTE = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  for (let band = 1; band <= DEPTH_BANDS; band++) {
    out.set(
      [0, 0, 0, Math.round((DEPTH_MAX_ALPHA * band) / DEPTH_BANDS)],
      band * 4,
    );
  }
  return out;
})();
// The generator's pollution layer (Biotech; 0 clean, 1..4 bands of the
// tile's pollution): a sickly olive, denser where more polluted (our own
// colours, by eye).
const POLLUTION_LAYER = 3;
const POLLUTION_BANDS = 4;
const POLLUTION_PALETTE = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  for (let band = 1; band <= POLLUTION_BANDS; band++) {
    out.set([70, 66, 30, 60 + 40 * band], band * 4);
  }
  return out;
})();
// The generator's good start layer: 1 on or beside a road that reaches a town
// of every faction trading with you from the start, 2 with large hills or
// mountains near for stone (our own colours: amber, then green).
const GOOD_START_LAYER = 4;
const GOOD_START_PALETTE = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  out.set([240, 170, 30, 170], 1 * 4);
  out.set([40, 200, 80, 210], 2 * 4);
  return out;
})();
// The hill sprites over hilly tiles: the game's own, written by the RimWorld
// generator, art © Ludeon Studios; ours in the same layout (8 × 2 cells of
// 64 px, four hilliness kinds of two columns each, two variants a row).
const HILL_SPRITES: { url: string; columns: number; rows: number } | null = {
  url: `${BASE_PATH}/globe/hills.png`,
  columns: 8,
  rows: 2,
};
// Our own hill pictures (`rw hills-own-atlas`), shown with our own art.
const OWN_HILLS_URL = `${BASE_PATH}/globe/hills-own.png`;
// The rivers (the generator's `globeLines`, kinds 0–3: HugeRiver, LargeRiver,
// River, Creek). The game draws each at its `widthOnWorld`, a fraction of the
// tile's edge either side of its middle; about 1.15 × that in centre spacings.
// Drawn as lines through tile centres, narrower so the widest river stays
// inside its tile, with a full-tile mouth at the sea (the owner's "something in
// between", 2026-11-24); with either art, since the owner found these closer to
// the game than the port of its river mesh (2026-11-26, again 2026-11-27).
const EDGE_TO_SPACING = 1.15;
const RIVER_WIDTHS = [0.8, 0.6, 0.4, 0.2];
// The ocean's palette index (the generator's biomes, place plus one).
const OCEAN = 13;
// Rivers in the colour of shallow water and with no outline, as the game's look
// (the owner's screenshots, 2026-11-26): the border pass takes the water's
// colour, so a river meets the sea without a seam.
const RIVER_WATER = `rgb(${PALETTE[OCEAN].join(",")})`;
const RIVER_BORDER = RIVER_WATER;
// The narrow rivers: this share of the wide ones' border, and a bank this wide
// on each side (in centre spacings). A mouth (the generator's kinds 9–12, the
// segment from the sea cell into the land) starts at the coastline, the
// segment's middle (the package's `startAtMiddle`): the sea's cell covers the
// river, as in the game (the owner, 2026-11-26, from screenshots; with an
// outline it had looked worse, 2026-11-24). It is this many times the river's
// width there and eases into the river over the next segment. Our own choices,
// by eye.
const NARROW = 0.6;
const BANK = 0.08;
const MOUTH_KIND = 9;
const MOUTH_FLARE = 1.6;
const MOUTH_KINDS = RIVER_WIDTHS.map((_, i) => MOUTH_KIND + i);
const narrow = (w: number, flare: number) => {
  const border = NARROW * EDGE_TO_SPACING * w * flare;
  return [
    { width: border, color: RIVER_BORDER },
    { width: border - BANK, color: RIVER_WATER },
  ];
};
const NARROW_KINDS = [
  ...RIVER_WIDTHS.map((w) => narrow(w, 1)),
  ...Array.from({ length: MOUTH_KIND - RIVER_WIDTHS.length }, () => []),
  ...RIVER_WIDTHS.map((w) => narrow(w, MOUTH_FLARE)),
];
// The sprite layer's id, for `visible`.
const SPRITES_ID = "hillSprites";
// The settlements (the generator's `globeTowns`: tile, faction, first of its
// faction, latitude, longitude) as dots, and the roads (`globeRoads`, kinds
// 4–8: DirtPath, DirtRoad, StoneRoad, AncientAsphaltRoad,
// AncientAsphaltHighway) as lines, drawn as the game draws its world roads:
// layer by layer over the whole world (Outline, Dirt, Stone, Gravel, Asphalt,
// the game's layer order and colours), each road with the game's width in each
// of its layers (the edge fraction turned into centre spacings), round at both
// ends.
const TOWNS_ID = "towns";
// The landmarks' pictures (Odyssey): the game's `World/Landmarks` atlases in
// one sheet (`rw landmarks-atlas`: 8 atlases of 2 × 2 cells a row, 128 px a
// cell), shown with the settlements' switch; or our own pictures in the same
// layout (`rw landmarks-own-atlas`; the owner, 2026-11-24: the two side by
// side with a switch).
const LANDMARKS_ID = "landmarks";
// Odyssey's orbit stations (the generator's `globeOrbitTowns`: faction,
// latitude, longitude): the game's orbit layer at radius 130 against the
// surface's 100 (`PlanetLayerSettingsDef` Orbit). The game shows one layer's
// objects at a time: a station only while the orbit is selected, a town only
// while the surface is (`WorldObject.VisibleInBackground`,
// `HiddenBehindTerrainNow`).
const ORBIT_ID = "orbit";
const ORBIT_NUMBERS = 3;
const ORBIT_ALTITUDE = 1.3;
// The game selects the orbit by zoom (`WorldCameraDriver`, with the default
// `Prefs.ZoomSwitchWorldLayer`): zooming out past the surface's farthest
// camera, 1100 from the centre against the radius 100, selects the orbit;
// zooming in past the orbit's nearest, 125 + its `extraCameraAltitude` 300 =
// 425, selects the surface again. The globe's camera goes out to 8 radii, not
// 11, so the surface's threshold is scaled by 8 / 11, to 3.1. The orbit's is
// our own choice (the owner, 2026-11-29: the game's farthest, scaled to the
// globe's 7.9, asked for too much zooming out): 5 radii.
const ORBIT_FROM = 5;
const SURFACE_BELOW = (425 / 1100) * 8;
// A station's icon, the SpaceSettlement's `expandingIconTexture`, tinted by
// its faction's colour as the game tints it.
const ORBIT_ICON = "SettlementPlatform";
// The sun on the game's site selection screen (`GenCelestial`
// `CurSunPositionInWorldSpace` before a game starts): noon over the chosen
// tile on day 0, so over its longitude, at the latitude atan(−0.2) of day 0
// (the game's 60-day year swings the sun between ±11.31°). With no tile
// chosen, noon over longitude 0.
const SUN_LATITUDE = (Math.atan(-0.2) * 180) / Math.PI;
const LANDMARK_SHEET = { columns: 16, rows: 10 };
const LANDMARK_URLS = {
  game: `${BASE_PATH}/globe/landmarks.png`,
  own: `${BASE_PATH}/globe/landmarks-own.png`,
};
const ROADS_ID = "roads";
const TOWN_NUMBERS = 5;
// The game's five DLC: Royalty, Ideology, Biotech, Anomaly, Odyssey, one bit
// each in a set's mask.
const DLC_COUNT = 5;
// The sets of DLC (bit masks) whose settlements and roads the generator gives:
// every one of them. Tested against saves of the game: Core alone, Core with
// Royalty, Biotech, Anomaly or Odyssey, and Core with all five.
const FACTION_SETS = Array.from({ length: 1 << DLC_COUNT }, (_, set) => set);
const TOWN_DOT = { radius: 4, fill: "#f4e3b5" };
const ROAD_KIND = 4;
// The game's road layers: draw order and colour (0..1).
const ROAD_LAYERS = {
  outline: { order: 0, rgb: [0.1, 0.1, 0.1] },
  dirt: { order: 100, rgb: [0.5, 0.4, 0.3] },
  stone: { order: 200, rgb: [0.4, 0.4, 0.4] },
  gravel: { order: 300, rgb: [0.5, 0.5, 0.5] },
  asphalt: { order: 400, rgb: [0.3, 0.3, 0.3] },
};
type RoadLayer = keyof typeof ROAD_LAYERS;
// The game fades each road layer from opaque on its middle line to clear at
// its sides, so what shows is about half its width (the owner's screenshots,
// 2026-11-27); our ribbons are opaque, so they take that half.
const ROAD_VISIBLE = 0.5;
const roadPass = (layer: RoadLayer, width: number) => ({
  width: ROAD_VISIBLE * EDGE_TO_SPACING * width,
  color: `rgb(${ROAD_LAYERS[layer].rgb.map((c) => Math.round(c * 255)).join(",")})`,
  order: ROAD_LAYERS[layer].order,
});
// Each road's layers and widths, the game's `worldRenderSteps`.
const ROAD_KINDS = [
  ...Array.from({ length: ROAD_KIND }, () => []),
  [roadPass("outline", 0.35), roadPass("dirt", 0.2)],
  [roadPass("outline", 0.55), roadPass("dirt", 0.4)],
  [roadPass("outline", 0.55), roadPass("stone", 0.4)],
  [
    roadPass("outline", 0.65),
    roadPass("gravel", 0.5),
    roadPass("asphalt", 0.25),
  ],
  [
    roadPass("outline", 0.95),
    roadPass("gravel", 0.8),
    roadPass("asphalt", 0.55),
  ],
];
type Town = {
  name: string;
  faction: string;
  // The faction's world map icon (a file in `globe/icons/`) and colour.
  icon: string;
  color: string;
  lat: number;
  lon: number;
};
// A settlement's icon as the game draws it: the faction's white icon
// multiplied by the faction's colour, clipped to the icon's own shape.
const TOWN_ICON_SIZE = 22;
// A landmark's icon in the tile card: the game's own point-of-interest icon.
const LANDMARK_ICON_URL = `${BASE_PATH}/globe/icons/LandmarkExpanding.png`;
// The coastal landmarks' water (islands, bays, fjords): the game blends the
// tile's own ground with the ocean by a mask; the RimWorld generator writes the
// water of each mask, clipped to the tile's hexagon, into one sheet of
// 8 masks a row, 2 × 2 cells of 128 px each, shown with either art.
const MASKS_ID = "landmarkMasks";
const MASK_SHEET = {
  url: `${BASE_PATH}/globe/landmark-masks.png`,
  columns: 16,
  rows: 2,
};
// The world's named features (islands, seas, mountain ranges, biome
// regions; the generator's `globeWorldFeatures`): a label each, on the tile
// the game centres it on, its size grown with the feature's span in tiles
// (the label's size steps are our own choice).
const FEATURES_ID = "features";
const FEATURE_LABEL_MIN = 10;
const FEATURE_LABEL_PER_TILE = 0.25;
const FEATURE_LABEL_MAX = 20;
type WorldLabel = { name: string; lat: number; lon: number; span: number };
const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const featureLabel = (label: WorldLabel) => {
  const px = Math.min(
    FEATURE_LABEL_MAX,
    FEATURE_LABEL_MIN + label.span * FEATURE_LABEL_PER_TILE,
  );
  return {
    size: 0,
    html: `<span style="position:absolute;transform:translate(-50%,-50%);white-space:nowrap;pointer-events:none;font:600 ${px}px sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 2px #000">${escapeHtml(label.name)}</span>`,
  };
};
const townIcon = (icon: string, color: string) => {
  const url = `${BASE_PATH}/globe/icons/${icon}.png`;
  return {
    size: TOWN_ICON_SIZE,
    html: `<div style="width:100%;height:100%;pointer-events:none;background:url('${url}') center/contain no-repeat,${color};background-blend-mode:multiply;-webkit-mask:url('${url}') center/contain no-repeat;mask:url('${url}') center/contain no-repeat"></div>`,
  };
};
// The globe's height: most of the screen, never less than a phone needs (our
// own choice).
const GLOBE_HEIGHT = { xs: 420, md: "70vh" };
// How near a link's tile is shown, in radii from the centre (our own choice:
// close enough to see a tile's picture).
const LINK_FOCUS_DISTANCE = 1.15;

// The hover card's heading icon.
const CARD_ICON = 28;

// Selects the orbit or the surface by the camera's distance, as the game's
// zoom does (`ORBIT_FROM`, `SURFACE_BELOW`); between the two it keeps the
// layer it has.
function LayerByZoom({ onOrbit }: { onOrbit: (orbit: boolean) => void }) {
  const { view } = useGlobe();
  useEffect(() => {
    if (!view) {
      return;
    }
    const check = () => {
      const distance = view.camera.position.length();
      if (distance >= ORBIT_FROM) {
        onOrbit(true);
      } else if (distance < SURFACE_BELOW) {
        onOrbit(false);
      }
    };
    view.afterRender.add(check);
    return () => {
      view.afterRender.delete(check);
    };
  }, [view, onOrbit]);
  return null;
}

// What the hovered tile holds, as a card in the globe's bottom-left corner: a
// heading (the settlement, the landmark, or the biome), then the ground, the
// roads, the pollution and the tile's features (the game's labels).
function TileCard({
  tile,
  rows,
  towns,
  size,
}: {
  tile: Tile;
  rows: string[][];
  towns: Town[];
  // The map side chosen in the settings.
  size: number;
}) {
  const intl = useIntl();
  const of = (kind: string) => rows.filter((r) => r[0] === kind);
  const settlement = of("settlement")[0];
  const landmark = of("landmark")[0];
  const town = settlement
    ? towns.find((t) => t.name === settlement[1])
    : undefined;
  const mutators = of("mutator").map((r) => r[1]);
  const roads = of("road").map((r) =>
    intl.formatMessage({ id: `pages.globe.roadKinds.${r[1]}` }),
  );
  const pollution = of("pollution")[0];
  // The generator's geyser counts, one a side of the game's map sizes then the
  // development ones, the order `MAP_SIZES` and `DEV_MAP_SIZES` keep.
  const geysers = of("geysers")[0]?.[1].split(",").map(Number)[
    [...MAP_SIZES, ...DEV_MAP_SIZES].indexOf(size)
  ];
  const biome = intl.formatMessage({ id: `pages.globe.classes.${tile.biome}` });
  const title = settlement?.[1] ?? landmark?.[1] ?? biome;
  const subtitle = settlement?.[2] ?? landmark?.[2] ?? null;
  return (
    <Box
      sx={{
        position: "absolute",
        left: 12,
        bottom: 12,
        width: CARD_WIDTH,
        maxWidth: "calc(100% - 24px)",
        bgcolor: CARD.bg,
        border: `1px solid ${CARD.line}`,
        borderRadius: 1.5,
        backdropFilter: "blur(6px)",
        color: CARD.text,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <Stack
        direction="row"
        spacing={1.25}
        sx={{
          alignItems: "center",
          px: 1.5,
          py: 1,
          borderBottom: `1px solid ${CARD.line}`,
        }}
      >
        {town?.icon ? (
          <Box
            sx={{ width: CARD_ICON, height: CARD_ICON, flexShrink: 0 }}
            dangerouslySetInnerHTML={{
              __html: townIcon(town.icon, town.color).html,
            }}
          />
        ) : landmark ? (
          <Box
            component="img"
            src={LANDMARK_ICON_URL}
            alt=""
            sx={{ width: CARD_ICON, height: CARD_ICON, flexShrink: 0 }}
          />
        ) : null}
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            sx={{ color: CARD.text, lineHeight: 1.25 }}
            noWrap
          >
            {title}
          </Typography>
          <Typography variant="caption" sx={{ color: CARD.muted }} noWrap>
            {subtitle ?? (
              <FormattedMessage
                id="pages.globe.cell"
                values={{ id: tile.id }}
              />
            )}
          </Typography>
        </Box>
      </Stack>
      <Box sx={{ px: 1.5, py: 0.75 }}>
        {settlement || landmark ? (
          <CardRow label={intl.formatMessage({ id: "pages.globe.terrain" })}>
            {biome}
            {isWater(tile) ? null : (
              <>
                {", "}
                <FormattedMessage id={`pages.globe.hills.${tile.hills}`} />
              </>
            )}
          </CardRow>
        ) : isWater(tile) ? null : (
          <CardRow label={intl.formatMessage({ id: "pages.globe.terrain" })}>
            <FormattedMessage id={`pages.globe.hills.${tile.hills}`} />
          </CardRow>
        )}
        {roads.length > 0 ? (
          <CardRow
            label={intl.formatMessage({ id: "pages.globe.badge.roads" })}
          >
            {intl.formatList(roads)}
          </CardRow>
        ) : null}
        {pollution ? (
          <CardRow
            label={intl.formatMessage({ id: "pages.globe.badge.pollution" })}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box
                sx={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: CARD.line,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    width: `${Number(pollution[1]) * 100}%`,
                    height: "100%",
                    bgcolor: CARD.pollution,
                  }}
                />
              </Box>
              <span>
                {intl.formatNumber(Number(pollution[1]), { style: "percent" })}
              </span>
            </Stack>
          </CardRow>
        ) : null}
        {mutators.length > 0 ? (
          <CardRow
            label={intl.formatMessage({ id: "pages.globe.badge.features" })}
          >
            {intl.formatList(mutators)}
          </CardRow>
        ) : null}
        {geysers !== undefined && !isWater(tile) ? (
          <CardRow
            label={intl.formatMessage({ id: "pages.globe.badge.geysers" })}
          >
            <FormattedMessage
              id="pages.globe.badge.geysersValue"
              values={{ count: geysers, side: size }}
            />
          </CardRow>
        ) : null}
      </Box>
    </Box>
  );
}

export function GlobeScreen() {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [initial] = useState(() => readSettings(params));
  const [client, setClient] = useState<CellsClient | null>(null);
  const [seed, setSeed] = useState(initial.seed);
  const [ground, setGround] = useState<Uint8Array | null>(null);
  const [depth, setDepth] = useState<Uint8Array | null>(null);
  const [pollution, setPollution] = useState<Uint8Array | null>(null);
  // The one switch (the owner, 2026-11-27: "the art, ours or Ludeon's, and no
  // other switches"): the game's pictures, or ours.
  const [ownArt, setOwnArt] = useState(false);
  // The game's "View orbit" (Odyssey): the orbit selected, the surface's
  // roads, rivers, landmarks and world objects hidden (their draw layers'
  // `VisibleWhenLayerNotSelected` false), the stations at full opacity.
  const [orbitView, setOrbitView] = useState(false);
  const [dayNight, setDayNight] = useState(false);
  const [goodStart, setGoodStart] = useState(false);
  // The good start layer with the world it was computed for.
  const [goodStartColors, setGoodStartColors] = useState<{
    key: string;
    colors: Uint8Array;
  } | null>(null);
  const [quads, setQuads] = useState<Float32Array | null>(null);
  const [narrowRivers, setNarrowRivers] = useState<Uint32Array | null>(null);
  // The settlements and roads with the world they were computed for.
  const [settled, setSettled] = useState<{
    key: string;
    towns: Town[];
    roads: Uint32Array;
    // The landmarks' pictures (Odyssey): empty without it.
    landmarks: Float32Array;
    // The coastal landmarks' water, as sprites of the mask sheet.
    masks: Float32Array;
    // Odyssey's orbit stations: empty without it.
    orbit: Town[];
    // The world's named features.
    features: WorldLabel[];
  } | null>(null);
  // The feature names on the globe, as the game shows them by default.
  const [featureNames, setFeatureNames] = useState(true);
  const [hover, setHover] = useState<Tile | null>(null);
  // What is on the hovered tile beyond its ground (`globeTileFeatures`: a
  // kind, then its fields, a row each).
  const [hoverFeatures, setHoverFeatures] = useState<string[][]>([]);
  const [picked, setPicked] = useState<Tile | null>(null);
  // The picked tile's lines from `globeTileFeatures`, for its pane.
  const [pickedFeatures, setPickedFeatures] = useState<string[][]>([]);
  const [focus, setFocus] = useState<GlobeProps["focus"]>(null);
  const focused = useRef(false);
  const [dev, setDev] = useState(false);
  // Only the latest hover's answer is shown.
  const hoverTurn = useRef(0);
  // The factions data handed to the generator, by set of DLC.
  const loadedSets = useRef<Record<number, Promise<boolean>>>({});

  const { control, handleSubmit, setValue } = useForm<Settings>({
    defaultValues: initial,
  });
  const values = useWatch({ control }) as Settings;
  const settings: Settings = { ...values, seed };
  const key = generatorKey(settings);
  const query = settingsQuery(settings);
  const coverage = settings.coverage;
  const tile = settings.tile;

  // The generator runs in the package's workers, never on this thread.
  useEffect(() => {
    const c = new CellsClient(
      new GlobeClient(new URL(WASM_PATH, window.location.href).href),
    );
    let live = true;
    // The workers start with the first call; the page uses the client after.
    void Promise.resolve().then(() => live && setClient(c));
    return () => {
      live = false;
      c.close();
    };
  }, []);

  // The address follows the settings, so a link opens the same planet.
  useEffect(() => {
    router.replace(`${pathname}?${query}`, { scroll: false });
  }, [router, pathname, query]);

  // The ground's colours depend only on what shapes the planet; a new seed
  // recolours the mesh, a new coverage rebuilds it.
  const planetKey = planetKeyOf(settings);
  const dlc = settings.dlc;
  const settledKey = `${planetKey}\n${coverage}`;
  const current = settled?.key === settledKey ? settled : null;
  const towns = current?.towns ?? null;
  const roads = current?.roads ?? null;
  useEffect(() => {
    if (!client) {
      return;
    }
    let live = true;
    client.colors(planetKey, coverage, 0).then((c) => live && setGround(c));
    client
      .colors(planetKey, coverage, POLLUTION_LAYER)
      .then((c) => live && setPollution(c));
    client
      .colors(planetKey, coverage, DEPTH_LAYER)
      .then((c) => live && setDepth(c));
    // The rivers with their mouths marked (the third argument).
    client
      .call<Uint32Array>("globeLines", [planetKey, coverage, 1])
      .then((l) => live && setNarrowRivers(l));
    if (HILL_SPRITES) {
      client.sprites(planetKey, coverage).then((q) => live && setQuads(q));
    }
    // The factions step and the roads, for a set of DLC the generator settles:
    // its data is a static file, fetched once and handed to the generator.
    if (!FACTION_SETS.includes(dlc)) {
      return () => {
        live = false;
      };
    }
    const data = (loadedSets.current[dlc] ??= fetch(
      `${BASE_PATH}/globe/factions-${dlc}.bin`,
    )
      .then((r) => r.arrayBuffer())
      .then((b) =>
        client.call<boolean>("globeFactionData", [dlc, new Uint8Array(b)]),
      ));
    data
      .then(() =>
        Promise.all([
          client.call<Float64Array>("globeTowns", [planetKey, coverage]),
          client.call<string>("globeTownNames", [planetKey, coverage]),
          client.call<string>("globeFactions", [planetKey, coverage]),
          client.call<Uint32Array>("globeRoads", [planetKey, coverage]),
          client.call<Float32Array>("globeLandmarkSprites", [
            planetKey,
            coverage,
          ]),
          // The hills again: a landmark's tile has none (Odyssey), known now.
          client.sprites(planetKey, coverage),
          client.call<Float32Array>("globeLandmarkMasks", [
            planetKey,
            coverage,
          ]),
          client.call<Float64Array>("globeOrbitTowns", [planetKey, coverage]),
          client.call<string>("globeOrbitNames", [planetKey, coverage]),
          client.call<string>("globeWorldFeatures", [planetKey, coverage]),
        ]),
      )
      .then(
        ([
          at,
          names,
          factions,
          r,
          landmarks,
          hillQuads,
          masks,
          orbitAt,
          orbitNames,
          featureLines,
        ]) => {
          if (!live) {
            return;
          }
          if (HILL_SPRITES) {
            setQuads(hillQuads);
          }
          const townNames = names.split("\n");
          // def, name, icon, colour, one faction a line.
          const factionRows = factions.split("\n").map((l) => l.split("\t"));
          const out: Town[] = [];
          for (let i = 0; i * TOWN_NUMBERS < at.length; i++) {
            const k = i * TOWN_NUMBERS;
            const row = factionRows[at[k + 1]] ?? [];
            out.push({
              name: townNames[i],
              faction: row[1] ?? "",
              icon: row[2] ?? "",
              color: row[3] ?? TOWN_DOT.fill,
              lat: at[k + 3],
              lon: at[k + 4],
            });
          }
          const stationNames = orbitNames.split("\n");
          const orbit: Town[] = [];
          for (let i = 0; i * ORBIT_NUMBERS < orbitAt.length; i++) {
            const k = i * ORBIT_NUMBERS;
            const row = factionRows[orbitAt[k]] ?? [];
            orbit.push({
              name: stationNames[i],
              faction: row[1] ?? "",
              icon: row[2] ?? "",
              color: row[3] ?? TOWN_DOT.fill,
              lat: orbitAt[k + 1],
              lon: orbitAt[k + 2],
            });
          }
          // kind, name, latitude, longitude, span, one feature a line.
          const features = featureLines
            .split("\n")
            .filter(Boolean)
            .map((l) => {
              const [, name, lat, lon, span] = l.split("\t");
              return {
                name,
                lat: Number(lat),
                lon: Number(lon),
                span: Number(span),
              };
            });
          setSettled({
            key: `${planetKey}\n${coverage}`,
            towns: out,
            roads: r,
            landmarks,
            masks,
            orbit,
            features,
          });
        },
      );
    return () => {
      live = false;
    };
  }, [client, planetKey, coverage, dlc]);

  // The good start layer needs the settlements and roads, so it is asked for
  // once they are in, and only while its switch is on.
  useEffect(() => {
    if (!client || !goodStart || !current) {
      return;
    }
    let live = true;
    client
      .colors(planetKey, coverage, GOOD_START_LAYER)
      .then((c) => live && setGoodStartColors({ key: settledKey, colors: c }));
    return () => {
      live = false;
    };
  }, [client, goodStart, current, planetKey, coverage, settledKey]);
  const goodStartLayer =
    goodStart && goodStartColors?.key === settledKey
      ? goodStartColors.colors
      : null;

  // The picked tile, read again whenever the planet changes under it.
  useEffect(() => {
    if (!client || tile === null) {
      return;
    }
    let live = true;
    Promise.all([
      readTile(client, key, coverage, tile),
      client.call<string>("globeTileFeatures", [planetKey, coverage, tile]),
    ]).then(([t, f]) => {
      if (!live) {
        return;
      }
      setPicked(t);
      setPickedFeatures(f ? f.split("\n").map((l) => l.split("\t")) : []);
      // A link that names a tile opens the globe turned to it, once.
      if (t && t.id === initial.tile && !focused.current) {
        focused.current = true;
        setFocus({ lat: t.lat, lon: t.lon, distance: LINK_FOCUS_DISTANCE });
      }
    });
    return () => {
      live = false;
    };
  }, [client, key, planetKey, coverage, tile, initial.tile, current]);

  const surface = useMemo((): CellsProps | null => {
    if (!client || !ground) {
      return null;
    }
    const pick = new Uint8Array(ground.length);
    if (tile !== null && tile < pick.length) {
      pick[tile] = 1;
    }
    return {
      client,
      grid: coverage,
      ground: { colors: ground, palette: GROUND_PALETTE },
      layers: [
        ...(depth
          ? [{ id: "depth", colors: depth, palette: DEPTH_PALETTE }]
          : []),
        ...(pollution
          ? [{ id: "pollution", colors: pollution, palette: POLLUTION_PALETTE }]
          : []),
        ...(goodStartLayer
          ? [
              {
                id: "goodStart",
                colors: goodStartLayer,
                palette: GOOD_START_PALETTE,
              },
            ]
          : []),
        { id: "pick", colors: pick, palette: PICK_PALETTE },
      ],
      lines: [
        ...(narrowRivers
          ? [
              {
                id: "riversNarrow",
                data: narrowRivers,
                kinds: NARROW_KINDS,
                startAtMiddle: MOUTH_KINDS,
              },
            ]
          : []),
        ...(roads && roads.length > 0
          ? [
              {
                id: ROADS_ID,
                data: roads,
                kinds: ROAD_KINDS,
                roundEnds: true,
                shape: "game" as const,
              },
            ]
          : []),
      ],
      // The game draws no cell borders (the owner's screenshots, 2026-11-26).
      borders: false,
    };
  }, [
    client,
    coverage,
    ground,
    depth,
    pollution,
    goodStartLayer,
    narrowRivers,
    roads,
    tile,
  ]);
  const orbitTowns = current?.orbit ?? null;
  const inOrbit = orbitView && (orbitTowns?.length ?? 0) > 0;
  const visible = useMemo(
    () => ({
      pick: true,
      depth: true,
      pollution: true,
      goodStart: true,
      riversNarrow: !inOrbit,
      [SPRITES_ID]: true,
      [ROADS_ID]: !inOrbit,
      [TOWNS_ID]: !inOrbit,
      [LANDMARKS_ID]: !inOrbit,
      [ORBIT_ID]: inOrbit,
      [MASKS_ID]: true,
      [FEATURES_ID]: featureNames && !inOrbit,
    }),
    [inOrbit, featureNames],
  );
  const worldLabels = current?.features ?? null;
  // The settlements only: a landmark shows as its picture on the ground and
  // its name in the tile card, not as a pin (the owner, 2026-11-27).
  const markers = useMemo(() => {
    const pin = (t: Town, layer: string) => ({
      layer,
      lat: t.lat,
      lon: t.lon,
      title: intl.formatMessage(
        { id: "pages.globe.town" },
        { town: t.name, faction: t.faction },
      ),
      ...(t.icon ? { icon: townIcon(t.icon, t.color) } : { dot: TOWN_DOT }),
    });
    return [
      ...(towns ?? []).map((t) => pin(t, TOWNS_ID)),
      ...(orbitTowns ?? []).map((t) => ({
        ...pin(t, ORBIT_ID),
        icon: townIcon(ORBIT_ICON, t.color),
        altitude: ORBIT_ALTITUDE,
      })),
      ...(worldLabels ?? []).map((label) => ({
        layer: FEATURES_ID,
        lat: label.lat,
        lon: label.lon,
        icon: featureLabel(label),
        interactive: false,
      })),
    ];
  }, [towns, orbitTowns, worldLabels, intl]);
  const landmarkQuads = current?.landmarks ?? null;
  const masks = current?.masks ?? null;
  const sprites = useMemo(
    () => [
      ...(HILL_SPRITES && quads
        ? [
            {
              id: SPRITES_ID,
              ...HILL_SPRITES,
              ...(ownArt ? { url: OWN_HILLS_URL } : {}),
              quads,
            },
          ]
        : []),
      ...(landmarkQuads && landmarkQuads.length > 0
        ? [
            {
              id: LANDMARKS_ID,
              ...LANDMARK_SHEET,
              url: LANDMARK_URLS[ownArt ? "own" : "game"],
              quads: landmarkQuads,
            },
          ]
        : []),
      ...(masks && masks.length > 0
        ? [{ id: MASKS_ID, ...MASK_SHEET, quads: masks }]
        : []),
    ],
    [quads, landmarkQuads, masks, ownArt],
  );

  const onHover = (point: GlobePoint | null) => {
    const turn = ++hoverTurn.current;
    if (!client || !point || point.cell === undefined) {
      setHover(null);
      setHoverFeatures([]);
      return;
    }
    void Promise.all([
      readTile(client, key, coverage, point.cell),
      client.call<string>("globeTileFeatures", [
        planetKey,
        coverage,
        point.cell,
      ]),
    ]).then(([t, f]) => {
      if (turn !== hoverTurn.current) {
        return;
      }
      setHover(t);
      setHoverFeatures(f ? f.split("\n").map((l) => l.split("\t")) : []);
    });
  };
  const onClick = (point: GlobePoint) => {
    if (point.cell !== undefined) {
      setValue("tile", point.cell);
    }
  };
  const shown = tile !== null && picked?.id === tile ? picked : null;
  const sun = dayNight ? { lat: SUN_LATITUDE, lon: shown?.lon ?? 0 } : null;

  return (
    <>
      <ArchiveBar />
      <Container
        component="form"
        maxWidth="lg"
        onSubmit={handleSubmit((v) => setSeed(v.seed.trim()))}
        sx={{ py: 2 }}
      >
        <Typography variant="h5" component="h1">
          <FormattedMessage id="pages.globe.title" />
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          <FormattedMessage id="pages.globe.lead" />
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ my: 2, alignItems: { sm: "center" } }}
        >
          <WorldFields control={control} dev={dev} />
          <Button
            type="submit"
            variant="contained"
            sx={{ flexShrink: 0, alignSelf: { xs: "stretch", sm: "auto" } }}
          >
            <FormattedMessage id="pages.globe.show" />
          </Button>
        </Stack>
        <Box sx={{ position: "relative", height: GLOBE_HEIGHT }}>
          <Globe
            background={SPACE}
            markers={markers}
            visible={visible}
            focus={focus}
            sun={sun}
            onHover={onHover}
            onClick={onClick}
          >
            {surface ? <Cells {...surface} sprites={sprites} /> : null}
            <Glow />
            {(orbitTowns?.length ?? 0) > 0 ? (
              <LayerByZoom onOrbit={setOrbitView} />
            ) : null}
            {/* The game's clouds are its orbit view's haze: opacity 0 while
                the surface is selected, eased over 0.15 s
                (`WorldDrawLayer_Clouds`). */}
            <Clouds
              noise={`${BASE_PATH}/globe/perlin.png`}
              map={`${BASE_PATH}/globe/clouds.png`}
              ramp={`${BASE_PATH}/globe/sunset.png`}
              opacity={inOrbit ? 1 : 0}
            />
            {/* The globe's own buttons (the owner, 2026-11-29: the package's, for every game). */}
            <Toolbar>
              <DayNight
                value={dayNight}
                onChange={setDayNight}
                labels={{
                  day: intl.formatMessage({ id: "pages.globe.alwaysDay" }),
                  dayNight: intl.formatMessage({ id: "pages.globe.dayNight" }),
                }}
              />
            </Toolbar>
          </Globe>
          {/* A clicked tile keeps the game's inspector pane; without one the
              hovered tile gets the short card. */}
          {shown ? (
            <TilePane
              tile={shown}
              rows={pickedFeatures}
              size={settings.size}
              seed={seed}
              coverage={coverage}
              season={settings.season}
            />
          ) : hover ? (
            <TileCard
              tile={hover}
              rows={hoverFeatures}
              towns={towns ?? []}
              size={settings.size}
            />
          ) : !ground ? (
            <Paper
              elevation={2}
              sx={{
                position: "absolute",
                left: 12,
                bottom: 12,
                px: 1.5,
                py: 0.75,
                pointerEvents: "none",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="pages.globe.loading" />
              </Typography>
            </Paper>
          ) : null}
        </Box>
        {HILL_SPRITES && !ownArt ? (
          <Typography
            variant="caption"
            color="text.secondary"
            component="p"
            sx={{ mt: 0.5 }}
          >
            <FormattedMessage id="pages.globe.artCredit" />
          </Typography>
        ) : null}
        <Box
          sx={{
            mt: 3,
            display: "grid",
            gap: 4,
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          }}
        >
          <Stack spacing={2}>
            <Typography variant="subtitle1">
              {shown ? (
                <FormattedMessage
                  id="pages.globe.picked"
                  values={{ id: shown.id }}
                />
              ) : (
                <FormattedMessage id="pages.globe.pick" />
              )}
            </Typography>
            {shown ? <TileDetails tile={shown} /> : null}
          </Stack>
          <Stack spacing={2}>
            <MapFields control={control} dev={dev} size={settings.size} />
            <Button
              component={Link}
              href={`/tools/map?${query}`}
              variant="contained"
              disabled={!shown || isWater(shown)}
            >
              <FormattedMessage id="pages.globe.openMap" />
            </Button>
            {shown && isWater(shown) ? (
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="pages.globe.water" />
              </Typography>
            ) : null}
            <Typography variant="body2" color="text.secondary">
              <FormattedMessage id="pages.globe.link" />
            </Typography>
          </Stack>
          <Stack spacing={2}>
            <WorldSliders control={control} />
            <DlcField control={control} />
            <FactionsField control={control} />
            <FormControlLabel
              control={
                <Switch
                  id="globe-own-art"
                  checked={ownArt}
                  onChange={(event) => setOwnArt(event.target.checked)}
                />
              }
              label={intl.formatMessage({ id: "pages.globe.ownArt" })}
            />
            <FormControlLabel
              control={
                <Switch
                  id="globe-feature-names"
                  checked={featureNames}
                  onChange={(event) => setFeatureNames(event.target.checked)}
                />
              }
              label={intl.formatMessage({ id: "pages.globe.featureNames" })}
            />
            <FormControlLabel
              control={
                <Switch
                  id="globe-good-start"
                  checked={goodStart}
                  onChange={(event) => setGoodStart(event.target.checked)}
                />
              }
              label={intl.formatMessage({ id: "pages.globe.goodStart" })}
            />
            {goodStart ? (
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="pages.globe.goodStartNote" />
              </Typography>
            ) : null}
            <FormControlLabel
              control={
                <Switch
                  id="settings-dev"
                  checked={dev}
                  onChange={(event) => setDev(event.target.checked)}
                />
              }
              label={intl.formatMessage({ id: "settings.dev" })}
            />
          </Stack>
        </Box>
        <GameMatch
          layers={GLOBE_LAYERS}
          note={<FormattedMessage id="pages.match.firstWorld" />}
        />
      </Container>
    </>
  );
}
