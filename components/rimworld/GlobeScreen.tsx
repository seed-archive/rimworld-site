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
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";
import { GlobeClient } from "@seed-archive/globe/client";
import Globe, { type Cells, type GlobePoint } from "@seed-archive/globe/globe";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import {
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
  generatorKey,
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
// The generator's hilliness layer (1 flat .. 5 impassable): mountainous tiles
// shaded, impassable ones dark, the rest left clear (our own colours).
const HILLS_LAYER = 1;
const HILLS_PALETTE = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  out.set([70, 60, 50, 120], 4 * 4);
  out.set([30, 26, 22, 220], 5 * 4);
  return out;
})();
// The hill sprites over hilly tiles (the owner, 2026-11-24: behind a flag, a
// sheet of their own): the game's own, written by the RimWorld generator, art
// © Ludeon Studios. `null` turns the layer off; a drawing of ours replaces it
// by its address, in the same layout (8 × 2 cells of 64 px, four hilliness
// kinds of two columns each, two variants a row).
const HILL_SPRITES: { url: string; columns: number; rows: number } | null = {
  url: `${BASE_PATH}/globe/hills.png`,
  columns: 8,
  rows: 2,
};
// The rivers (the generator's `globeLines`, kinds 0–3: HugeRiver, LargeRiver,
// River, Creek). The game draws each as a border at its `widthOnWorld` and the
// water at `widthOnWorld − 0.2`, a fraction of the tile's edge either side of
// its middle; about 1.15 × that in centre spacings. Water in the game's river
// colour; the border darker (our own choice: the game gives both one colour
// and tells them apart by texture).
// Ways to draw the rivers, to compare (the owner, 2026-11-24): our lines
// through tile centres at the game's widths ("wide"); the same narrower, so
// the widest river stays inside its tile, with a full-tile mouth at the sea
// ("narrow", the owner's "something in between"); the game's own river mesh;
// or none.
const RIVER_STYLES = ["narrow", "wide", "game", "none"] as const;
type RiverStyle = (typeof RIVER_STYLES)[number];
const EDGE_TO_SPACING = 1.15;
const RIVER_WIDTHS = [0.8, 0.6, 0.4, 0.2];
const RIVER_WATER = "rgb(73,82,100)";
const RIVER_BORDER = "rgb(44,50,62)";
const RIVER_KINDS = RIVER_WIDTHS.map((w) => [
  { width: EDGE_TO_SPACING * w, color: RIVER_BORDER },
  { width: EDGE_TO_SPACING * (w - 0.2), color: RIVER_WATER },
]);
// The narrow rivers: this share of the wide ones' border, and a bank this wide
// on each side (in centre spacings). A mouth (the generator's kinds 9–12, the
// segment from the sea cell's centre into the land) is this many times the
// river's width and eases into the river over the next segment. Our own
// choices, by eye; the owner, 2026-11-24, kept this over a mouth cut at the
// coastline (the package's `startAtMiddle`), which looked worse.
const NARROW = 0.6;
const BANK = 0.08;
const MOUTH_KIND = 9;
const MOUTH_FLARE = 1.6;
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
// The globe's height: most of the screen, never less than a phone needs (our
// own choice).
const GLOBE_HEIGHT = { xs: 420, md: "70vh" };

export function GlobeScreen() {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [initial] = useState(() => readSettings(params));
  const [client, setClient] = useState<GlobeClient | null>(null);
  const [seed, setSeed] = useState(initial.seed);
  const [ground, setGround] = useState<Uint8Array | null>(null);
  const [hills, setHills] = useState<Uint8Array | null>(null);
  const [showHills, setShowHills] = useState(true);
  const [quads, setQuads] = useState<Float32Array | null>(null);
  const [showSprites, setShowSprites] = useState(true);
  const [rivers, setRivers] = useState<Uint32Array | null>(null);
  const [riverMesh, setRiverMesh] = useState<Float32Array[] | null>(null);
  const [riverStyle, setRiverStyle] = useState<RiverStyle>("narrow");
  const [narrowRivers, setNarrowRivers] = useState<Uint32Array | null>(null);
  const [hover, setHover] = useState<Tile | null>(null);
  const [picked, setPicked] = useState<Tile | null>(null);
  const [dev, setDev] = useState(false);
  const [borders, setBorders] = useState(true);
  // Only the latest hover's answer is shown.
  const hoverTurn = useRef(0);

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
    const c = new GlobeClient(new URL(WASM_PATH, window.location.href).href);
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
  const planetKey = [
    seed,
    coverage,
    settings.temperature,
    settings.rainfall,
  ].join("\n");
  useEffect(() => {
    if (!client) {
      return;
    }
    let live = true;
    client.colors(planetKey, coverage, 0).then((c) => live && setGround(c));
    client
      .colors(planetKey, coverage, HILLS_LAYER)
      .then((c) => live && setHills(c));
    client.lines(planetKey, coverage).then((l) => live && setRivers(l));
    // The same lines with their mouths marked (the third argument).
    client
      .cellCall<Uint32Array>("globeLines", [planetKey, coverage, 1])
      .then((l) => live && setNarrowRivers(l));
    // The game's river mesh: pass 0 the border, 1 the water.
    Promise.all(
      [0, 1].map((pass) =>
        client.cellCall<Float32Array>("globeRiverMesh", [
          planetKey,
          coverage,
          pass,
        ]),
      ),
    ).then((passes) => live && setRiverMesh(passes));
    if (HILL_SPRITES) {
      client.sprites(planetKey, coverage).then((q) => live && setQuads(q));
    }
    return () => {
      live = false;
    };
  }, [client, planetKey, coverage]);

  // The picked tile, read again whenever the planet changes under it.
  useEffect(() => {
    if (!client || tile === null) {
      return;
    }
    let live = true;
    readTile(client, key, coverage, tile).then((t) => live && setPicked(t));
    return () => {
      live = false;
    };
  }, [client, key, coverage, tile]);

  const surface = useMemo((): Cells | null => {
    if (!client || !ground) {
      return null;
    }
    const pick = new Uint8Array(ground.length);
    if (tile !== null && tile < pick.length) {
      pick[tile] = 1;
    }
    return {
      kind: "cells",
      client,
      grid: coverage,
      ground: { colors: ground, palette: GROUND_PALETTE },
      layers: [
        ...(hills
          ? [{ id: "hills", colors: hills, palette: HILLS_PALETTE }]
          : []),
        { id: "pick", colors: pick, palette: PICK_PALETTE },
      ],
      lines: [
        ...(rivers ? [{ id: "rivers", data: rivers, kinds: RIVER_KINDS }] : []),
        ...(narrowRivers
          ? [{ id: "riversNarrow", data: narrowRivers, kinds: NARROW_KINDS }]
          : []),
      ],
      borders,
    };
  }, [client, coverage, ground, hills, rivers, narrowRivers, tile, borders]);
  const visible = useMemo(
    () => ({
      pick: true,
      hills: showHills,
      rivers: riverStyle === "wide",
      riversNarrow: riverStyle === "narrow",
      riversGame: riverStyle === "game",
      [SPRITES_ID]: showSprites,
    }),
    [showHills, riverStyle, showSprites],
  );
  const meshes = useMemo(
    () =>
      riverMesh
        ? [
            {
              id: "riversGame",
              passes: riverMesh.map((data) => ({ data, color: RIVER_WATER })),
            },
          ]
        : [],
    [riverMesh],
  );
  const sprites = useMemo(
    () =>
      HILL_SPRITES && quads ? [{ id: SPRITES_ID, ...HILL_SPRITES, quads }] : [],
    [quads],
  );

  const onHover = (point: GlobePoint | null) => {
    const turn = ++hoverTurn.current;
    if (!client || !point || point.cell === undefined) {
      setHover(null);
      return;
    }
    void readTile(client, key, coverage, point.cell).then(
      (t) => turn === hoverTurn.current && setHover(t),
    );
  };
  const onClick = (point: GlobePoint) => {
    if (point.cell !== undefined) {
      setValue("tile", point.cell);
    }
  };
  const shown = tile !== null && picked?.id === tile ? picked : null;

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
            surface={surface}
            background={SPACE}
            sprites={sprites}
            meshes={meshes}
            visible={visible}
            onHover={onHover}
            onClick={onClick}
          />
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
            {hover ? (
              <Typography variant="body2">
                <FormattedMessage
                  id="pages.globe.cell"
                  values={{ id: hover.id }}
                />
                {" · "}
                <FormattedMessage id={`pages.globe.classes.${hover.biome}`} />
                {isWater(hover) ? null : (
                  <>
                    {" · "}
                    <FormattedMessage id={`pages.globe.hills.${hover.hills}`} />
                  </>
                )}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage
                  id={ground ? "pages.globe.hover" : "pages.globe.loading"}
                />
              </Typography>
            )}
          </Paper>
        </Box>
        {HILL_SPRITES && showSprites ? (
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
            <FormControlLabel
              control={
                <Switch
                  id="globe-borders"
                  checked={borders}
                  onChange={(event) => setBorders(event.target.checked)}
                />
              }
              label={intl.formatMessage({ id: "pages.globe.borders" })}
            />
            <FormControlLabel
              control={
                <Switch
                  id="globe-hills"
                  checked={showHills}
                  onChange={(event) => setShowHills(event.target.checked)}
                />
              }
              label={intl.formatMessage({ id: "pages.globe.showHills" })}
            />
            <Stack spacing={0.5}>
              <Typography variant="body2" id="globe-rivers-label">
                <FormattedMessage id="pages.globe.rivers" />
              </Typography>
              <ToggleButtonGroup
                size="small"
                exclusive
                value={riverStyle}
                onChange={(_, value: RiverStyle | null) =>
                  value && setRiverStyle(value)
                }
                aria-labelledby="globe-rivers-label"
              >
                {RIVER_STYLES.map((style) => (
                  <ToggleButton key={style} value={style}>
                    <FormattedMessage id={`pages.globe.riverStyles.${style}`} />
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Stack>
            {HILL_SPRITES ? (
              <FormControlLabel
                control={
                  <Switch
                    id="globe-hill-sprites"
                    checked={showSprites}
                    onChange={(event) => setShowSprites(event.target.checked)}
                  />
                }
                label={intl.formatMessage({ id: "pages.globe.hillSprites" })}
              />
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
      </Container>
    </>
  );
}
