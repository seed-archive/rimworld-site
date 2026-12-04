import type { FC, ReactNode } from "react";
import Box from "@mui/material/Box";
import Chip, { type ChipProps } from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { FormattedMessage } from "react-intl";

import {
  GAME_VERSION,
  type MapLayer,
  MatchStatus,
} from "@/lib/rimworld/map-status";

const STATUS_COLOUR: Record<MatchStatus, ChipProps["color"]> = {
  [MatchStatus.TESTED]: "success",
  [MatchStatus.PORTED]: "info",
  [MatchStatus.LOOK]: "default",
  [MatchStatus.OPEN]: "warning",
};

export interface IGameMatchProps {
  layers: MapLayer[];
  // A line under the list, for what holds for the whole tool.
  note?: ReactNode;
}

// How close each layer a map tool shows is to the game.
export const GameMatch: FC<IGameMatchProps> = ({ layers, note }) => (
  <Box component="section" sx={{ mt: 3 }}>
    <Typography variant="subtitle1" component="h2">
      <FormattedMessage id="pages.match.title" />
    </Typography>
    <Typography variant="body2" color="text.secondary" gutterBottom>
      <FormattedMessage
        id="pages.match.version"
        values={{ version: GAME_VERSION }}
      />
    </Typography>
    <Stack component="ul" spacing={0.75} sx={{ p: 0, m: 0, listStyle: "none" }}>
      {layers.map((layer) => (
        <Stack
          key={layer.id}
          component="li"
          direction="row"
          spacing={1}
          sx={{ alignItems: "center" }}
        >
          <Chip
            size="small"
            color={STATUS_COLOUR[layer.status]}
            variant="outlined"
            label={
              <FormattedMessage id={`pages.match.status.${layer.status}`} />
            }
          />
          <Typography variant="body2">
            <FormattedMessage id={`pages.match.layers.${layer.id}`} />
          </Typography>
        </Stack>
      ))}
    </Stack>
    {note ? (
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
        {note}
      </Typography>
    ) : null}
  </Box>
);
