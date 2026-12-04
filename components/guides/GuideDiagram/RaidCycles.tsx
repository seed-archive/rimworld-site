"use client";

import { FC } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { useIntl } from "react-intl";

import { diagramMessage, GuideDiagram } from "@/lib/rimworld/guide-diagrams";

import { Legend, SWATCH } from "./Plan";
import { StyledSvg } from "./styled";

// royal-ascent.md: the High Stellarch stays 12 days, and raids come on a
// cycle of a day on and half a day off.
const STAY_DAYS = 12;
const RAID_DAYS = 1;
const QUIET_DAYS = 0.5;
const CYCLE_DAYS = RAID_DAYS + QUIET_DAYS;
// A tick on the day axis every so many days: our own choice.
const TICK_DAYS = 3;

// The drawing's measures, in its own units.
const WIDTH = 420;
const BAR = 28;
const AXIS = 22;
const DAY = WIDTH / STAY_DAYS;

const name = GuideDiagram.ROYAL_ASCENT_TIMELINE;

// The stay as a bar of days: each cycle's day of raids, then its quiet half
// day, with the days counted below.
export const RaidCycles: FC = () => {
  const theme = useTheme();
  const { palette } = theme;
  const { formatMessage, formatNumber } = useIntl();
  const text = (id: string) => formatMessage({ id: diagramMessage(name, id) });
  const cycles = Array.from(
    { length: STAY_DAYS / CYCLE_DAYS },
    (_, at) => at * CYCLE_DAYS,
  );
  const ticks = Array.from(
    { length: STAY_DAYS / TICK_DAYS + 1 },
    (_, at) => at * TICK_DAYS,
  );
  const looks = { raid: palette.error.light, quiet: palette.grey[200] };
  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2" component="p">
        {text("cycles")}
      </Typography>
      <StyledSvg
        viewBox={`0 0 ${WIDTH} ${BAR + AXIS}`}
        width={WIDTH}
        role="img"
        aria-label={text("cycles")}
      >
        {cycles.map((start) => (
          <g key={start}>
            <rect
              x={start * DAY}
              width={RAID_DAYS * DAY}
              height={BAR}
              fill={looks.raid}
              stroke={palette.background.paper}
            />
            <rect
              x={(start + RAID_DAYS) * DAY}
              width={QUIET_DAYS * DAY}
              height={BAR}
              fill={looks.quiet}
              stroke={palette.background.paper}
            />
          </g>
        ))}
        {ticks.map((day) => (
          <text
            key={day}
            x={Math.min(Math.max(day * DAY, 8), WIDTH - 8)}
            y={BAR + AXIS - 6}
            textAnchor="middle"
            fontSize={12}
            fill={palette.text.secondary}
          >
            {formatNumber(day)}
          </text>
        ))}
      </StyledSvg>
      <Legend
        items={[
          {
            label: text("legend.raid"),
            swatch: <rect width={SWATCH} height={SWATCH} fill={looks.raid} />,
          },
          {
            label: text("legend.quiet"),
            swatch: <rect width={SWATCH} height={SWATCH} fill={looks.quiet} />,
          },
        ]}
      />
    </Stack>
  );
};
