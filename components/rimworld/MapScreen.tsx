"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Link from "@/components/LocaleLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";
import type { Card } from "@seed-archive/map/card";
import { MapClient } from "@seed-archive/map/client";
import type { Marker, Overlay } from "@seed-archive/map/viewer";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { GameMatch } from "@/components/rimworld/GameMatch";
import { MapFields } from "@/components/rimworld/SettingsFields";
import { COLONY_LAYERS, uncheckedTile } from "@/lib/rimworld/map-status";
import {
  CHUNKS_LAYER,
  DEFENCE_LAYER,
  rgba,
  SNOW_LAYER,
  TEMPLE_LAYER,
  TERRAIN_PALETTE,
} from "@/lib/rimworld/palette";
import { handOnce, SetFile, setFileQuery } from "@/lib/rimworld/globe-sets";
import {
  generatorKey,
  readSettings,
  type Settings,
  settingsQuery,
  WASM_PATH,
} from "@/lib/rimworld/settings";

// Leaflet touches `window`, so the viewer loads in the browser only.
const Viewer = dynamic(() => import("@seed-archive/map/viewer"), {
  ssr: false,
});

// A map is 200 to 400 cells across: at zoom 3 a cell is eight pixels, at −2 a
// quarter of one (our own choice).
const MIN_ZOOM = -2;
const MAX_ZOOM = 3;
// A world of cells: at zoom 0 a pixel is one cell, and nothing finer is
// computed (the shared rule of the archive's maps).
const MAX_NATIVE_ZOOM = 0;
const BACKGROUND = "#1b1f24";
// Kept as constants: the viewer rebuilds its tiles on a new array or object.
// The generator's layer 0 is the Ancient Dangers' rects, layer 1 the
// defensible spots, layer 2 the snow at the start, layer 3 the rock chunks.
const OVERLAYS: Overlay[] = [
  { id: "temples", layer: 0, palette: TEMPLE_LAYER },
  { id: "defence", layer: 1, palette: DEFENCE_LAYER },
  { id: "snow", layer: 2, palette: SNOW_LAYER },
  { id: "chunks", layer: 3, palette: CHUNKS_LAYER },
];
// The switchable layers; one visibility object per combination of switches,
// so the viewer sees a new one only when a switch changes.
const SWITCHED = ["defence", "snow", "chunks"];
const visibleKey = (on: Record<string, boolean>) =>
  SWITCHED.map((id) => Number(on[id])).join("");
const VISIBLE: Record<string, Record<string, boolean>> = Object.fromEntries(
  Array.from({ length: 2 ** SWITCHED.length }, (_, mask) => {
    const on = Object.fromEntries(
      SWITCHED.map((id, bit) => [id, Boolean(mask & (1 << bit))]),
    );
    return [visibleKey(on), { temples: true, ...on }];
  }),
);
// The kinds of places the generator numbers.
const PLACE_KINDS = ["geyser", "temple"];
// A temple's dot beside a geyser's white (our own choice).
const DOTS = [
  { radius: 5, fill: "#ffffff" },
  { radius: 7, fill: "#e6963c" },
];

// A set of DLC's two files (`setFileQuery`) handed to the generator once a
// client (`handOnce`): the world's factions step (the tile's mutators come
// from it) and the colony map's tables.
async function handSet(
  client: MapClient,
  dlc: number,
  factions: Uint8Array,
  colony: Uint8Array,
): Promise<void> {
  await handOnce(client, SetFile.FACTIONS, dlc, () =>
    client.call<boolean>("globeFactionData", [dlc, factions]),
  );
  await handOnce(client, SetFile.COLONY, dlc, () =>
    client.call<boolean>("colonyData", [dlc, colony]),
  );
}

function moduleUrl(): string {
  return new URL(WASM_PATH, window.location.href).href;
}

export function MapScreen() {
  const intl = useIntl();
  const t = useCallback(
    (id: string, values?: Record<string, string | number>) =>
      intl.formatMessage({ id }, values),
    [intl],
  );
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [initial] = useState(() => readSettings(params));
  const [dev, setDev] = useState(false);
  const [defence, setDefence] = useState(false);
  const [snow, setSnow] = useState(false);
  const [chunks, setChunks] = useState(false);
  const { control } = useForm<Settings>({ defaultValues: initial });
  const values = useWatch({ control }) as Settings;
  const settings: Settings = { ...initial, ...values };
  const key = generatorKey(settings);
  const query = settingsQuery(settings);

  const [client, setClient] = useState<MapClient | null>(null);
  const palette = useMemo(() => rgba(TERRAIN_PALETTE), []);

  useEffect(() => {
    router.replace(`${pathname}?${query}`, { scroll: false });
  }, [router, pathname, query]);

  useEffect(() => {
    const c = new MapClient(moduleUrl());
    let live = true;
    c.worlds("").then(() => live && setClient(c));
    return () => {
      live = false;
      c.close();
    };
  }, []);

  const tile = settings.tile;
  const coverage = settings.coverage;
  const dlc = settings.dlc;
  const factions = useQuery(setFileQuery(SetFile.FACTIONS, dlc)).data;
  const colony = useQuery(setFileQuery(SetFile.COLONY, dlc)).data;
  // Every answer of the generator is a query (the `react` rule → Server
  // data), keyed by what it is computed from; the last one stays on screen
  // until the new one is in.
  const asked = client !== null && tile !== null;
  const biome =
    useQuery({
      queryKey: ["map", "cell", key, coverage, tile],
      queryFn: async () => {
        const cell = await client!.call<Float64Array>("globeCell", [
          key,
          coverage,
          tile!,
        ]);
        return cell[0] ?? null;
      },
      enabled: asked,
      placeholderData: keepPreviousData,
    }).data ?? null;
  // The map is drawn once its set's data is in: the viewer mounts on the
  // world, so it never asks for tiles before.
  const colonyRead = useQuery({
    queryKey: ["map", "colony", key, coverage, tile, dlc],
    queryFn: async () => {
      await handSet(client!, dlc, factions!, colony!);
      const [worlds, places, lines] = await Promise.all([
        client!.worlds(key),
        client!.places(key, 0),
        client!.call<string>("globeTileFeatures", [key, coverage, tile!]),
      ]);
      return { worlds, places, lines };
    },
    enabled: asked && factions !== undefined && colony !== undefined,
    placeholderData: keepPreviousData,
  }).data;
  // The tile's feature lines, one array a line (the globe's tile features).
  const features = useMemo(
    () =>
      colonyRead?.lines
        ? colonyRead.lines.split("\n").map((l) => l.split("\t"))
        : [],
    [colonyRead],
  );
  const markers = useMemo(() => {
    const raw = colonyRead?.places ?? new Float32Array();
    const out: Marker[] = [];
    for (let i = 0; i + 3 <= raw.length; i += 3) {
      const [kind, x, y] = raw.slice(i, i + 3);
      out.push({
        layer: "places",
        x,
        y,
        card: {
          title: t(`pages.map.places.${PLACE_KINDS[kind]}`),
          meta: `x ${Math.floor(x)}, z ${Math.floor(y)}`,
          lines: kind === 1 ? [t("pages.map.templeNote")] : [],
        },
        dot: DOTS[kind],
      });
    }
    return out;
  }, [colonyRead, t]);

  const firstWorld = colonyRead?.worlds[0];
  const world = useMemo(
    () => (firstWorld ? { index: 0, bounds: firstWorld } : null),
    [firstWorld],
  );

  const describe = useCallback(
    async (x: number, y: number): Promise<Card | null> => {
      if (!client) {
        return null;
      }
      const [terrain] = await client.point(key, 0, x, y);
      return terrain
        ? {
            title: t(`pages.map.terrain.${terrain}`),
            meta: `x ${Math.floor(x)}, z ${Math.floor(y)}`,
            lines: [],
          }
        : null;
    },
    [client, key, t],
  );

  const labels = useMemo(
    () => ({
      pin: t("pages.map.pin"),
      removePin: t("pages.map.removePin"),
      length: (units: number) => t("pages.map.length", { n: units }),
    }),
    [t],
  );

  const unchecked = uncheckedTile(features);

  // The map fills a screen of its own; the block on how close it is to the
  // game follows under it.
  return (
    <Box>
      <ArchiveBar />
      <Box component="main" sx={{ height: "100dvh", position: "relative" }}>
        <Typography variant="h1" sx={{ position: "absolute", left: -10000 }}>
          <FormattedMessage id="pages.map.title" />
        </Typography>
        {tile === null ? null : (
          <Viewer
            client={client}
            seed={key}
            world={world}
            palette={palette}
            background={BACKGROUND}
            overlays={OVERLAYS}
            visible={VISIBLE[visibleKey({ defence, snow, chunks })]}
            markers={markers}
            describe={describe}
            ruler
            focus={null}
            pinsKey="rimworld-pins"
            labels={labels}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            maxNativeZoom={MAX_NATIVE_ZOOM}
            scale={false}
          />
        )}
        <Paper
          elevation={3}
          sx={{
            position: "absolute",
            top: 16,
            left: 16,
            p: 2,
            zIndex: 1000,
            width: 280,
          }}
        >
          <Stack spacing={1.5}>
            <Box>
              <Typography variant="h6" component="p">
                <FormattedMessage id="pages.map.title" />
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {tile === null ? (
                  <FormattedMessage id="pages.map.noTile" />
                ) : (
                  <FormattedMessage
                    id="pages.map.where"
                    values={{
                      seed: settings.seed,
                      tile,
                      biome:
                        biome === null
                          ? "…"
                          : t(`pages.globe.classes.${biome}`),
                    }}
                  />
                )}
              </Typography>
            </Box>
            {tile !== null &&
            (unchecked.road || unchecked.mutators.length > 0) ? (
              <Alert severity="warning">
                <FormattedMessage id="pages.map.unchecked.title" />
                {unchecked.road ? (
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    <FormattedMessage id="pages.map.unchecked.road" />
                  </Typography>
                ) : null}
                {unchecked.mutators.map((label) => (
                  <Typography key={label} variant="body2" sx={{ mt: 0.5 }}>
                    <FormattedMessage
                      id="pages.map.unchecked.mutator"
                      values={{ feature: label }}
                    />
                  </Typography>
                ))}
              </Alert>
            ) : null}
            <MapFields control={control} dev={dev} size={settings.size} />
            <FormControlLabel
              control={
                <Switch
                  id="map-defence"
                  checked={defence}
                  onChange={(event) => setDefence(event.target.checked)}
                />
              }
              label={t("pages.map.defence")}
            />
            {defence ? (
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="pages.map.defenceNote" />
              </Typography>
            ) : null}
            <FormControlLabel
              control={
                <Switch
                  id="map-snow"
                  checked={snow}
                  onChange={(event) => setSnow(event.target.checked)}
                />
              }
              label={t("pages.map.snow")}
            />
            {snow ? (
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="pages.map.snowNote" />
              </Typography>
            ) : null}
            <FormControlLabel
              control={
                <Switch
                  id="map-chunks"
                  checked={chunks}
                  onChange={(event) => setChunks(event.target.checked)}
                />
              }
              label={t("pages.map.chunks")}
            />
            {chunks ? (
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="pages.map.chunksNote" />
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
              label={t("settings.dev")}
            />
            <Button
              component={Link}
              href={`/tools/globe?${query}`}
              variant="outlined"
            >
              <FormattedMessage id="pages.map.toGlobe" />
            </Button>
            <Typography variant="caption" color="text.secondary">
              <FormattedMessage id="pages.map.lead" />
            </Typography>
          </Stack>
        </Paper>
      </Box>
      <Container maxWidth="lg" sx={{ pb: 3 }}>
        <GameMatch layers={COLONY_LAYERS} />
      </Container>
    </Box>
  );
}
