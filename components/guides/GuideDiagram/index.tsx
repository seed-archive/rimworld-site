"use client";

import { FC } from "react";
import Stack from "@mui/material/Stack";
import { useIntl } from "react-intl";

import {
  diagramMessage,
  GuideDiagram as DiagramKey,
  isGuideDiagram,
  PLAN_DIAGRAMS,
} from "@/lib/rimworld/guide-diagrams";

import { Flow } from "./Flow";
import { FLOWS } from "./flows";
import { HiveZone } from "./HiveZone";
import { PlanDrawing } from "./Plan";
import { PLANS } from "./plans";
import { RaidCycles } from "./RaidCycles";
import { StyledFigure } from "./styled";

// One diagram's drawing: a floor plan, the hive map, or a flow (with the
// royal ascent's bar of raid days under its flow).
const Drawing: FC<{ name: DiagramKey }> = ({ name }) => {
  if (name === DiagramKey.HIVE_ZONE) {
    return <HiveZone />;
  }
  const plan = PLANS[name];
  if (plan) {
    return <PlanDrawing name={name} plan={plan} />;
  }
  return (
    <Stack spacing={3}>
      <Flow name={name} steps={FLOWS[name]!} />
      {name === DiagramKey.ROYAL_ASCENT_TIMELINE ? <RaidCycles /> : null}
    </Stack>
  );
};

export interface IGuideDiagramProps {
  name: string;
}

// A guide's diagram by its key (docs/guides.md → Diagrams), with the line
// that says what it shows; a plan also says it is an example, not a layout
// the game builds. A key with no diagram draws nothing.
export const GuideDiagram: FC<IGuideDiagramProps> = ({ name }) => {
  const { formatMessage } = useIntl();
  if (!isGuideDiagram(name)) {
    return null;
  }
  const caption = formatMessage({ id: diagramMessage(name, "caption") });
  const example = PLAN_DIAGRAMS.includes(name)
    ? formatMessage({ id: "archive.guideDiagram.example" })
    : null;
  return (
    <StyledFigure>
      <Drawing name={name} />
      <figcaption>
        {caption}
        {example ? ` ${example}` : null}
      </figcaption>
    </StyledFigure>
  );
};
