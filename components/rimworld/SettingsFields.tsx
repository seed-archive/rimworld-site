"use client";

import { useState } from "react";
import {
  type Control,
  Controller,
  useController,
  useWatch,
} from "react-hook-form";
import { Delete } from "@mui/icons-material";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { FormattedMessage, useIntl } from "react-intl";

import {
  COVERAGES,
  DEV_COVERAGES,
  DEV_MAP_SIZES,
  DLCS,
  LARGE_MAP,
  MAP_SIZES,
  POLLUTION_STEP,
  SEASONS,
  type Settings,
  SLIDER_NORMAL,
  SLIDER_STEPS,
  factionList,
} from "@/lib/rimworld/settings";
import {
  FACTIONS,
  MAX_VISIBLE_FACTIONS,
  factionWarnings,
  menuFactions,
  refusal,
} from "@/lib/rimworld/factions";
import { BASE_PATH } from "@/lib/site";

type SliderName = "rainfall" | "temperature" | "population" | "landmarks";
const SLIDERS: SliderName[] = [
  "rainfall",
  "temperature",
  "population",
  "landmarks",
];

// A seven-step slider as the game's world page draws it: low, normal, high.
function StepSlider({
  name,
  control,
}: {
  name: SliderName;
  control: Control<Settings>;
}) {
  const intl = useIntl();
  const marks = [
    { value: 0, label: intl.formatMessage({ id: `settings.${name}.low` }) },
    {
      value: SLIDER_NORMAL,
      label: intl.formatMessage({ id: "settings.normal" }),
    },
    {
      value: SLIDER_STEPS - 1,
      label: intl.formatMessage({ id: `settings.${name}.high` }),
    },
  ];
  return (
    <Box sx={{ px: 1 }}>
      <Typography variant="body2" id={`settings-${name}`}>
        <FormattedMessage id={`settings.${name}.label`} />
      </Typography>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Slider
            aria-labelledby={`settings-${name}`}
            value={field.value}
            onChange={(_, value) => field.onChange(value as number)}
            min={0}
            max={SLIDER_STEPS - 1}
            step={1}
            marks={marks}
            size="small"
          />
        )}
      />
    </Box>
  );
}

// The world page's seed and globe coverage.
export function WorldFields({
  control,
  dev,
}: {
  control: Control<Settings>;
  dev: boolean;
}) {
  const intl = useIntl();
  const coverages = dev ? [...DEV_COVERAGES, ...COVERAGES] : COVERAGES;
  return (
    <>
      <Controller
        name="seed"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id="settings-seed"
            size="small"
            label={intl.formatMessage({ id: "settings.seed" })}
            fullWidth
          />
        )}
      />
      <Controller
        name="coverage"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id="settings-coverage"
            select
            size="small"
            sx={{ minWidth: 170, flexShrink: 0 }}
            label={intl.formatMessage({ id: "settings.coverage" })}
            onChange={(event) => field.onChange(Number(event.target.value))}
          >
            {coverages.map((c) => (
              <MenuItem key={c} value={c}>
                {c}%
              </MenuItem>
            ))}
          </TextField>
        )}
      />
    </>
  );
}

// The DLC the world is made with: a list of checkboxes (the owner,
// 2026-11-26), kept as one bit a DLC.
export function DlcField({ control }: { control: Control<Settings> }) {
  const intl = useIntl();
  // A new set of DLC starts from its own default faction list, as a new game
  // builds the world page's list from the DLC it runs with.
  const { field: factions } = useController({ name: "factions", control });
  const name = (d: (typeof DLCS)[number]) =>
    intl.formatMessage({ id: `settings.dlcs.${d}` });
  return (
    <Controller
      name="dlc"
      control={control}
      render={({ field }) => {
        const chosen = DLCS.filter((_, i) => field.value & (1 << i));
        return (
          <TextField
            id="settings-dlc"
            select
            size="small"
            sx={{ minWidth: 170, flexShrink: 0 }}
            label={intl.formatMessage({ id: "settings.dlc" })}
            value={chosen}
            onChange={(event) => {
              const value = event.target.value as unknown as string[];
              field.onChange(
                DLCS.reduce(
                  (mask, d, i) => (value.includes(d) ? mask | (1 << i) : mask),
                  0,
                ),
              );
              factions.onChange(null);
            }}
            slotProps={{
              select: {
                multiple: true,
                renderValue: () =>
                  chosen.length === 0
                    ? intl.formatMessage({ id: "settings.dlcNone" })
                    : intl.formatList(chosen.map(name)),
              },
            }}
          >
            {DLCS.map((d) => (
              <MenuItem key={d} value={d}>
                <Checkbox size="small" checked={chosen.includes(d)} />
                <ListItemText primary={name(d)} />
              </MenuItem>
            ))}
          </TextField>
        );
      }}
    />
  );
}

// The world page's sliders: climate, population, landmarks, pollution.
export function WorldSliders({ control }: { control: Control<Settings> }) {
  return (
    <>
      {SLIDERS.map((name) => (
        <StepSlider key={name} name={name} control={control} />
      ))}
      <Box sx={{ px: 1 }}>
        <Typography variant="body2" id="settings-pollution">
          <FormattedMessage id="settings.pollution" />
        </Typography>
        <Controller
          name="pollution"
          control={control}
          render={({ field }) => (
            <Slider
              aria-labelledby="settings-pollution"
              value={field.value}
              onChange={(_, value) => field.onChange(value as number)}
              min={0}
              max={100}
              step={POLLUTION_STEP}
              valueLabelDisplay="auto"
              valueLabelFormat={(v) => `${v}%`}
              size="small"
            />
          )}
        />
      </Box>
    </>
  );
}

// The new game's advanced settings: map size and starting season.
export function MapFields({
  control,
  dev,
  size,
}: {
  control: Control<Settings>;
  dev: boolean;
  size: number;
}) {
  const intl = useIntl();
  const sizes = dev ? [...MAP_SIZES, ...DEV_MAP_SIZES] : MAP_SIZES;
  return (
    <>
      <Controller
        name="size"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id="settings-size"
            select
            size="small"
            label={intl.formatMessage({ id: "settings.size" })}
            onChange={(event) => field.onChange(Number(event.target.value))}
            helperText={
              size > LARGE_MAP
                ? intl.formatMessage({ id: "settings.sizeWarning" })
                : undefined
            }
          >
            {sizes.map((s) => (
              <MenuItem key={s} value={s}>
                <FormattedMessage
                  id="settings.sizeOption"
                  values={{ side: s, cells: s * s }}
                />
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name="season"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            id="settings-season"
            select
            size="small"
            label={intl.formatMessage({ id: "settings.season" })}
          >
            {SEASONS.map((s) => (
              <MenuItem key={s} value={s}>
                <FormattedMessage id={`settings.seasons.${s}`} />
              </MenuItem>
            ))}
          </TextField>
        )}
      />
    </>
  );
}

// A faction's icon as the game draws it in the panel: its white world map
// icon tinted by its default colour.
const FACTION_ICON_SIZE = 24;
// The game's `LabelCap`: a faction's label with its first letter capital.
const LABEL_CAP = { "&::first-letter": { textTransform: "uppercase" } };
function FactionIcon({ def }: { def: string }) {
  const { icon, color } = FACTIONS[def];
  const url = `url('${BASE_PATH}/globe/icons/${icon}.png') center/contain no-repeat`;
  return (
    <Box
      sx={{
        width: FACTION_ICON_SIZE,
        height: FACTION_ICON_SIZE,
        flexShrink: 0,
        background: `${url}, ${color}`,
        backgroundBlendMode: "multiply",
        mask: url,
      }}
    />
  );
}

// The world page's faction panel as the game has it: the list in its order
// (factions the game does not show stay in it unseen), a remove button a row,
// an "Add..." menu with the count of each faction or the reason it is
// refused, and the game's warnings under the list.
export function FactionsField({ control }: { control: Control<Settings> }) {
  const intl = useIntl();
  const { field } = useController({ name: "factions", control });
  const dlc = useWatch({ name: "dlc", control });
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const list = factionList(field.value, dlc);
  const tip = (def: string) => (
    <>
      <b>{FACTIONS[def].label}</b>
      <br />
      {FACTIONS[def].description}
    </>
  );
  return (
    <Box sx={{ px: 1 }}>
      <Tooltip
        title={intl.formatMessage(
          { id: "settings.factions.description" },
          { max: MAX_VISIBLE_FACTIONS },
        )}
      >
        <Typography variant="body2">
          <FormattedMessage id="settings.factions.label" />
        </Typography>
      </Tooltip>
      <Stack spacing={0.5} sx={{ my: 1 }}>
        {list.map((def, index) =>
          FACTIONS[def].display ? (
            <Tooltip key={`${def}-${index}`} title={tip(def)} placement="left">
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <FactionIcon def={def} />
                <Typography variant="body2" sx={{ flexGrow: 1, ...LABEL_CAP }}>
                  {FACTIONS[def].label}
                </Typography>
                <IconButton
                  size="small"
                  aria-label={intl.formatMessage(
                    { id: "settings.factions.remove" },
                    { name: FACTIONS[def].label },
                  )}
                  onClick={() =>
                    field.onChange(list.filter((_, i) => i !== index))
                  }
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Stack>
            </Tooltip>
          ) : null,
        )}
      </Stack>
      <Button
        size="small"
        variant="outlined"
        fullWidth
        onClick={(event) => setMenu(event.currentTarget)}
      >
        <FormattedMessage id="settings.factions.add" />
      </Button>
      <Menu anchorEl={menu} open={menu !== null} onClose={() => setMenu(null)}>
        {menuFactions(dlc).map((def) => {
          const refused = refusal(list, def);
          const count = list.filter((d) => d === def).length;
          return (
            <MenuItem
              key={def}
              disabled={refused !== null}
              title={FACTIONS[def].description}
              onClick={() => {
                field.onChange([...list, def]);
                setMenu(null);
              }}
            >
              <ListItemIcon>
                <FactionIcon def={def} />
              </ListItemIcon>
              <ListItemText
                sx={{ "& .MuiListItemText-primary": LABEL_CAP }}
                primary={
                  refused !== null
                    ? intl.formatMessage(
                        { id: `settings.factions.refused.${refused}` },
                        {
                          name: FACTIONS[def].label,
                          max: FACTIONS[def].max,
                          total: MAX_VISIBLE_FACTIONS,
                        },
                      )
                    : intl.formatMessage(
                        { id: "settings.factions.option" },
                        { name: FACTIONS[def].label, count },
                      )
                }
              />
            </MenuItem>
          );
        })}
      </Menu>
      {factionWarnings(list, dlc).map((warning) => (
        <Typography
          key={warning}
          variant="caption"
          color="warning.main"
          component="p"
          sx={{ mt: 0.5 }}
        >
          <FormattedMessage
            id={`settings.factions.warnings.${warning}`}
            values={{
              empire: FACTIONS.Empire.label,
              mechanoid: FACTIONS.Mechanoid.label,
              insect: FACTIONS.Insect.label,
            }}
          />
        </Typography>
      ))}
    </Box>
  );
}
