"use client";

import { FC, ReactNode, useId } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha, type Theme, useTheme } from "@mui/material/styles";
import { useIntl } from "react-intl";

import { diagramMessage, GuideDiagram } from "@/lib/rimworld/guide-diagrams";

import { type Panel, type Plan, Tile } from "./plans";
import { StyledLegend, StyledSvg } from "./styled";

// One cell of a plan, in the drawing's units.
export const CELL = 16;

interface Look {
  fill: string;
  // A person is a dot, everything else fills its cells.
  round?: boolean;
  // A ship part is outlined, so two parts side by side stay apart.
  outlined?: boolean;
}

function tileLook(theme: Theme, tile: Tile): Look {
  const { palette } = theme;
  switch (tile) {
    case Tile.WALL:
      return { fill: palette.grey[700] };
    case Tile.DOOR:
      return { fill: palette.warning.dark };
    case Tile.FLOOR:
      return { fill: palette.grey[200] };
    case Tile.KILL_ZONE:
      return { fill: alpha(palette.error.main, 0.15) };
    case Tile.SANDBAG:
      return { fill: palette.warning.light };
    case Tile.TRAP:
      return { fill: palette.error.main };
    case Tile.BUILDING:
      return { fill: palette.info.main };
    case Tile.SHOOTER:
      return { fill: palette.primary.main, round: true };
    case Tile.MELEE:
      return { fill: palette.success.dark, round: true };
    case Tile.RAIDER:
      return { fill: palette.error.light, round: true };
    case Tile.RAIDER_REACH:
      return { fill: palette.error.dark, round: true };
    case Tile.PRISONER:
      return { fill: palette.secondary.main, round: true };
    case Tile.BED:
      return { fill: palette.primary.light, outlined: true };
    case Tile.PATH:
      return { fill: palette.error.main };
    case Tile.BEAM:
      return { fill: palette.grey[500], outlined: true };
    case Tile.CASKET:
      return { fill: palette.primary.light, outlined: true };
    case Tile.CORE:
      return { fill: palette.secondary.main, outlined: true };
    case Tile.REACTOR:
      return { fill: palette.warning.main, outlined: true };
    case Tile.ENGINE:
      return { fill: palette.error.light, outlined: true };
    case Tile.SENSOR:
      return { fill: palette.success.main, outlined: true };
  }
}

// A swatch beside a legend's words.
export const SWATCH = 14;

export interface ILegendProps {
  items: { label: string; swatch: ReactNode }[];
}

export const Legend: FC<ILegendProps> = ({ items }) => (
  <StyledLegend>
    {items.map((item) => (
      <li key={item.label}>
        <svg width={SWATCH} height={SWATCH} aria-hidden>
          {item.swatch}
        </svg>
        <span>{item.label}</span>
      </li>
    ))}
  </StyledLegend>
);

// A tile's swatch: its look in one cell, or a line for a path.
function tileSwatch(theme: Theme, tile: Tile) {
  const look = tileLook(theme, tile);
  if (tile === Tile.PATH) {
    return (
      <line
        x1={0}
        y1={SWATCH / 2}
        x2={SWATCH}
        y2={SWATCH / 2}
        stroke={look.fill}
        strokeWidth={2}
        strokeDasharray="3 2"
      />
    );
  }
  return look.round ? (
    <circle
      cx={SWATCH / 2}
      cy={SWATCH / 2}
      r={SWATCH / 2 - 1}
      fill={look.fill}
    />
  ) : (
    <rect width={SWATCH} height={SWATCH} fill={look.fill} />
  );
}

interface IPanelSvgProps {
  panel: Panel;
  label: string;
  text: (id: string) => string;
}

const PanelSvg: FC<IPanelSvgProps> = ({ panel, label, text }) => {
  const theme = useTheme();
  const arrow = useId();
  const centre = (cell: number) => (cell + 0.5) * CELL;
  const width = panel.width * CELL;
  const height = panel.height * CELL;
  const path = tileLook(theme, Tile.PATH).fill;
  return (
    <StyledSvg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      role="img"
      aria-label={label}
    >
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 10 10"
          refX={8}
          refY={5}
          markerWidth={6}
          markerHeight={6}
          orient="auto-start-reverse"
        >
          <path d="M0,0 L10,5 L0,10 z" fill={path} />
        </marker>
      </defs>
      <rect
        width={width}
        height={height}
        fill={theme.palette.grey[50]}
        stroke={theme.palette.divider}
      />
      {panel.blocks.map((block, at) => {
        const look = tileLook(theme, block.tile);
        const w = block.w ?? 1;
        const h = block.h ?? 1;
        return look.round ? (
          <circle
            key={at}
            cx={centre(block.x)}
            cy={centre(block.y)}
            r={CELL * 0.38}
            fill={look.fill}
          />
        ) : (
          <rect
            key={at}
            x={block.x * CELL}
            y={block.y * CELL}
            width={w * CELL}
            height={h * CELL}
            fill={look.fill}
            stroke={look.outlined ? theme.palette.background.paper : "none"}
            strokeWidth={look.outlined ? 2 : 0}
          />
        );
      })}
      {(panel.heads ?? []).map(([x, y]) => (
        <circle
          key={`${x}:${y}`}
          cx={x * CELL + CELL * 0.3}
          cy={centre(y)}
          r={CELL * 0.18}
          fill={theme.palette.background.paper}
        />
      ))}
      {(panel.paths ?? []).map((points, at) => (
        <polyline
          key={at}
          points={points.map(([x, y]) => `${centre(x)},${centre(y)}`).join(" ")}
          fill="none"
          stroke={path}
          strokeWidth={2}
          strokeDasharray="6 4"
          markerEnd={`url(#${arrow})`}
        />
      ))}
      {(panel.notes ?? []).map((note) => (
        <text
          key={`${note.x}:${note.y}`}
          x={note.x * CELL}
          y={note.y * CELL}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={11}
          fill={theme.palette.text.secondary}
        >
          {text(note.id)}
        </text>
      ))}
    </StyledSvg>
  );
};

export interface IPlanDrawingProps {
  name: GuideDiagram;
  plan: Plan;
}

// A floor plan: each panel with its title, then the legend of its tiles.
export const PlanDrawing: FC<IPlanDrawingProps> = ({ name, plan }) => {
  const theme = useTheme();
  const { formatMessage } = useIntl();
  const text = (id: string) => formatMessage({ id: diagramMessage(name, id) });
  return (
    <Stack spacing={2}>
      {plan.panels.map((panel, at) => (
        <Stack key={panel.title ?? at} spacing={0.5}>
          {panel.title ? (
            <Typography variant="subtitle2" component="p">
              {text(`panel.${panel.title}`)}
            </Typography>
          ) : null}
          <PanelSvg
            panel={panel}
            label={text(panel.title ? `panel.${panel.title}` : "caption")}
            text={text}
          />
        </Stack>
      ))}
      <Legend
        items={plan.legend.map((tile) => ({
          label: text(`legend.${tile}`),
          swatch: tileSwatch(theme, tile),
        }))}
      />
    </Stack>
  );
};
