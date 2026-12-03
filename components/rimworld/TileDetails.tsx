"use client";

import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { CellsClient } from "@seed-archive/globe-cells/client";
import { FormattedMessage, FormattedNumber } from "react-intl";

// The game's growing temperatures for a twelfth's average, °C (a plant's
// optimal range when none is chosen).
export const GROWING_MIN = 6;
export const GROWING_MAX = 42;
// A twelfth is five days; the year sixty.
export const DAYS_PER_TWELFTH = 5;
// Hours a time zone: the game's 15° of longitude.
export const DEGREES_PER_HOUR = 15;
// The water biomes (the generator's numbering): no colony map, no stones.
const WATER = new Set([5, 13, 14]);

// What the panel shows of a tile, as the generator reads it.
export type Tile = {
  id: number;
  biome: number;
  hills: number;
  mapSeed: number;
  elevation: number;
  temperature: number;
  rainfall: number;
  lat: number;
  lon: number;
  min: number;
  max: number;
  rocks: number[];
  twelfths: number[];
};

export const isWater = (tile: Tile) => WATER.has(tile.biome);

// A tile read in the generator's worker; null past the last tile.
export async function readTile(
  client: CellsClient,
  key: string,
  coverage: number,
  id: number,
): Promise<Tile | null> {
  const v = await client.cell(key, coverage, id);
  if (v.length === 0) {
    return null;
  }
  return {
    id,
    biome: v[0],
    hills: v[2],
    mapSeed: v[3],
    elevation: v[4],
    temperature: v[5],
    rainfall: v[6],
    lat: v[8],
    lon: v[9],
    min: v[10],
    max: v[11],
    rocks: [v[12], v[13], v[14]].filter((r) => r >= 0),
    twelfths: Array.from(v.slice(15, 27)),
  };
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <TableRow>
      <TableCell sx={{ pl: 0, color: "text.secondary" }}>
        <FormattedMessage id={label} />
      </TableCell>
      <TableCell sx={{ pr: 0 }} align="right">
        {children}
      </TableCell>
    </TableRow>
  );
}

const whole = (v: number) => (
  <FormattedNumber value={v} maximumFractionDigits={0} />
);
const tenth = (v: number) => (
  <FormattedNumber
    value={v}
    minimumFractionDigits={1}
    maximumFractionDigits={1}
  />
);

// The tile as the game's world map tab lists it.
export function TileDetails({ tile }: { tile: Tile }) {
  const growing = tile.twelfths.filter(
    (t) => t >= GROWING_MIN && t <= GROWING_MAX,
  ).length;
  const zone = Math.round(tile.lon / DEGREES_PER_HOUR);
  const water = isWater(tile);
  return (
    <Box>
      <Typography variant="h6" component="p">
        <FormattedMessage id={`pages.globe.classes.${tile.biome}`} />
      </Typography>
      <Table size="small">
        <TableBody>
          {water ? null : (
            <Row label="pages.globe.terrain">
              <FormattedMessage id={`pages.globe.hills.${tile.hills}`} />
            </Row>
          )}
          <Row label="pages.globe.elevation">
            <FormattedMessage
              id="pages.globe.elevationValue"
              values={{ m: whole(tile.elevation) }}
            />
          </Row>
          <Row label="pages.globe.avgTemp">
            <FormattedMessage
              id="pages.globe.avgTempValue"
              values={{
                avg: tenth(tile.temperature),
                min: whole(tile.min),
                max: whole(tile.max),
              }}
            />
          </Row>
          <Row label="pages.globe.growing">
            {growing === 12 ? (
              <FormattedMessage id="pages.globe.growingAll" />
            ) : growing === 0 ? (
              <FormattedMessage id="pages.globe.growingNone" />
            ) : (
              <FormattedMessage
                id="pages.globe.growingDays"
                values={{ days: growing * DAYS_PER_TWELFTH }}
              />
            )}
          </Row>
          <Row label="pages.globe.rainfall">
            <FormattedMessage
              id="pages.globe.rainfallValue"
              values={{ mm: whole(tile.rainfall) }}
            />
          </Row>
          {water ? null : (
            <Row label="pages.globe.stones">
              {tile.rocks.map((r, i) => (
                <span key={r}>
                  {i ? ", " : null}
                  <FormattedMessage id={`pages.globe.rocks.${r}`} />
                </span>
              ))}
            </Row>
          )}
          <Row label="pages.globe.timeZone">{zone > 0 ? `+${zone}` : zone}</Row>
          <Row label="pages.globe.mapSeedLabel">{tile.mapSeed}</Row>
        </TableBody>
      </Table>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        <FormattedMessage id="pages.globe.quadrums" />
      </Typography>
      <Table size="small">
        <TableBody>
          <TableRow>
            {[0, 1, 2, 3].map((q) => {
              const avg =
                (tile.twelfths[q * 3] +
                  tile.twelfths[q * 3 + 1] +
                  tile.twelfths[q * 3 + 2]) /
                3;
              return (
                <TableCell key={q} align="center" sx={{ px: 0.5 }}>
                  <Typography
                    variant="caption"
                    component="div"
                    color="text.secondary"
                  >
                    <FormattedMessage id={`pages.globe.quadrum.${q}`} />
                  </Typography>
                  {tenth(avg)}°C
                </TableCell>
              );
            })}
          </TableRow>
        </TableBody>
      </Table>
    </Box>
  );
}
