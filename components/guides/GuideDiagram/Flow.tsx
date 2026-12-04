"use client";

import { FC, useId } from "react";
import { alpha, type Theme, useTheme } from "@mui/material/styles";
import { useIntl } from "react-intl";

import { diagramMessage, GuideDiagram } from "@/lib/rimworld/guide-diagrams";

import { type Step, Tone } from "./flows";
import { StyledSvg } from "./styled";

// The drawing's measures, in its own units: a box as wide as the drawing,
// its padding, its lines of words and the arrow between two boxes.
const WIDTH = 420;
const PAD = 10;
const TITLE_SIZE = 14;
const DETAIL_SIZE = 13;
const LINE = 18;
const GAP = 22;
// How wide a character is on average, as a share of the font's size: enough
// to break the words into lines that fit the box.
const CHAR_WIDTH = 0.55;

// Words broken into lines of at most `size` characters, at spaces.
function wrap(text: string, fontSize: number): string[] {
  const size = Math.floor((WIDTH - 2 * PAD) / (fontSize * CHAR_WIDTH));
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines.length - 1;
    if (last >= 0 && lines[last].length + 1 + word.length <= size) {
      lines[last] = `${lines[last]} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

function toneLook(theme: Theme, tone: Tone) {
  const { palette } = theme;
  switch (tone) {
    case Tone.STEP:
      return { fill: palette.grey[50], stroke: palette.grey[400] };
    case Tone.TIMER:
      return {
        fill: alpha(palette.warning.main, 0.12),
        stroke: palette.warning.main,
      };
    case Tone.END:
      return {
        fill: alpha(palette.primary.main, 0.1),
        stroke: palette.primary.main,
      };
  }
}

export interface IFlowProps {
  name: GuideDiagram;
  steps: Step[];
}

// A flow: one box a step, its title in bold over its detail, an arrow down
// to the next.
export const Flow: FC<IFlowProps> = ({ name, steps }) => {
  const theme = useTheme();
  const arrow = useId();
  const { formatMessage } = useIntl();
  const text = (id: string) => formatMessage({ id: diagramMessage(name, id) });
  const sized = steps.map((step) => {
    const title = wrap(text(`${step.id}.title`), TITLE_SIZE);
    const detail = wrap(text(`${step.id}.detail`), DETAIL_SIZE);
    const height = 2 * PAD + (title.length + detail.length) * LINE;
    return { step, title, detail, height };
  });
  // Each box starts below the ones above it and their arrows.
  const boxes = sized.map((box, at) => ({
    ...box,
    top: sized.slice(0, at).reduce((sum, above) => sum + above.height + GAP, 0),
  }));
  const last = boxes[boxes.length - 1];
  const height = last.top + last.height;
  const ink = theme.palette.text.primary;
  return (
    <StyledSvg
      viewBox={`0 0 ${WIDTH} ${height}`}
      width={WIDTH}
      role="img"
      aria-label={text("caption")}
    >
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 10 10"
          refX={9}
          refY={5}
          markerWidth={7}
          markerHeight={7}
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" fill={theme.palette.grey[600]} />
        </marker>
      </defs>
      {boxes.map((box, at) => {
        const look = toneLook(theme, box.step.tone);
        const lineTop = (line: number) =>
          box.top + PAD + line * LINE + LINE * 0.75;
        return (
          <g key={box.step.id}>
            <rect
              x={1}
              y={box.top + 1}
              width={WIDTH - 2}
              height={box.height - 2}
              rx={6}
              fill={look.fill}
              stroke={look.stroke}
            />
            {box.title.map((line, n) => (
              <text
                key={`t${n}`}
                x={PAD}
                y={lineTop(n)}
                fontSize={TITLE_SIZE}
                fontWeight={700}
                fill={ink}
              >
                {line}
              </text>
            ))}
            {box.detail.map((line, n) => (
              <text
                key={`d${n}`}
                x={PAD}
                y={lineTop(box.title.length + n)}
                fontSize={DETAIL_SIZE}
                fill={ink}
              >
                {line}
              </text>
            ))}
            {at < boxes.length - 1 ? (
              <line
                x1={WIDTH / 2}
                y1={box.top + box.height}
                x2={WIDTH / 2}
                y2={box.top + box.height + GAP - 2}
                stroke={theme.palette.grey[600]}
                strokeWidth={1.5}
                markerEnd={`url(#${arrow})`}
              />
            ) : null}
          </g>
        );
      })}
    </StyledSvg>
  );
};
