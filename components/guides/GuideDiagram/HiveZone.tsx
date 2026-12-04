"use client";

import { FC, useId } from "react";
import Stack from "@mui/material/Stack";
import { useTheme } from "@mui/material/styles";
import { useIntl } from "react-intl";

import { diagramMessage, GuideDiagram } from "@/lib/rimworld/guide-diagrams";

import { Legend, SWATCH } from "./Plan";
import { StyledSvg } from "./styled";

// infestations.md: a hive needs a cell under overhead mountain within 30
// cells of one of your buildings.
const HIVE_RANGE_CELLS = 30;

// The example map, in cells: its size, your buildings, the mountain's
// outline and a lit room carved into it. One cell is `UNIT` of the drawing.
const UNIT = 5;
const MAP = { w: 90, h: 60 };
const BUILDINGS = { x: 8, y: 24, w: 12, h: 10 };
const MOUNTAIN: [number, number][] = [
  [38, 0],
  [90, 0],
  [90, 60],
  [48, 60],
  [42, 45],
  [36, 30],
  [38, 12],
];
const LIT_ROOM = { x: 42, y: 27, w: 4, h: 4 };

const name = GuideDiagram.HIVE_ZONE;

// Where a hive can appear: the part of the mountain within 30 cells of your
// buildings, everything within 30 cells of a rectangle being that rectangle
// grown by 30 with corners rounded by 30.
export const HiveZone: FC = () => {
  const theme = useTheme();
  const { palette } = theme;
  const { formatMessage } = useIntl();
  const clip = useId();
  const text = (id: string) => formatMessage({ id: diagramMessage(name, id) });
  const range = {
    x: (BUILDINGS.x - HIVE_RANGE_CELLS) * UNIT,
    y: (BUILDINGS.y - HIVE_RANGE_CELLS) * UNIT,
    width: (BUILDINGS.w + 2 * HIVE_RANGE_CELLS) * UNIT,
    height: (BUILDINGS.h + 2 * HIVE_RANGE_CELLS) * UNIT,
    rx: HIVE_RANGE_CELLS * UNIT,
  };
  const mountain = MOUNTAIN.map(([x, y]) => `${x * UNIT},${y * UNIT}`).join(
    " ",
  );
  const looks = {
    building: palette.info.main,
    mountain: palette.grey[500],
    hive: palette.error.light,
    lit: palette.warning.light,
    range: palette.primary.main,
  };
  const width = MAP.w * UNIT;
  const height = MAP.h * UNIT;
  return (
    <Stack spacing={2}>
      <StyledSvg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        role="img"
        aria-label={text("caption")}
      >
        <defs>
          <clipPath id={clip}>
            <rect {...range} />
          </clipPath>
        </defs>
        <rect
          width={width}
          height={height}
          fill={palette.grey[50]}
          stroke={palette.divider}
        />
        <polygon points={mountain} fill={looks.mountain} />
        <polygon
          points={mountain}
          fill={looks.hive}
          clipPath={`url(#${clip})`}
        />
        <rect
          x={LIT_ROOM.x * UNIT}
          y={LIT_ROOM.y * UNIT}
          width={LIT_ROOM.w * UNIT}
          height={LIT_ROOM.h * UNIT}
          fill={looks.lit}
        />
        <rect
          {...range}
          fill="none"
          stroke={looks.range}
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        <rect
          x={BUILDINGS.x * UNIT}
          y={BUILDINGS.y * UNIT}
          width={BUILDINGS.w * UNIT}
          height={BUILDINGS.h * UNIT}
          fill={looks.building}
        />
      </StyledSvg>
      <Legend
        items={[
          {
            label: text("legend.building"),
            swatch: (
              <rect width={SWATCH} height={SWATCH} fill={looks.building} />
            ),
          },
          {
            label: text("legend.range"),
            swatch: (
              <rect
                x={1}
                y={1}
                width={SWATCH - 2}
                height={SWATCH - 2}
                fill="none"
                stroke={looks.range}
                strokeWidth={2}
                strokeDasharray="3 2"
              />
            ),
          },
          {
            label: text("legend.mountain"),
            swatch: (
              <rect width={SWATCH} height={SWATCH} fill={looks.mountain} />
            ),
          },
          {
            label: text("legend.hive"),
            swatch: <rect width={SWATCH} height={SWATCH} fill={looks.hive} />,
          },
          {
            label: text("legend.lit"),
            swatch: <rect width={SWATCH} height={SWATCH} fill={looks.lit} />,
          },
        ]}
      />
    </Stack>
  );
};
