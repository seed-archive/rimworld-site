"use client";

import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";

// The filters of a database page that lists rows of its own: a name and a DLC
// (`pages.database.filter.*`, the DLC by `pages.database.craft.pack.<pack>`),
// and the row's DLC under its name. "" is every DLC.
type Filter = { text: string; pack: string };
const ANY = "";

// The rows the reader's filter keeps, and the form that holds it.
export function useNameFilter<T extends { label: string; pack: string }>(
  rows: T[],
) {
  const { control } = useForm<Filter>({
    defaultValues: { text: "", pack: ANY },
  });
  const filter = useWatch({ control }) as Filter;
  const text = filter.text.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (filter.pack === ANY || r.pack === filter.pack) &&
      (text === "" || r.label.toLowerCase().includes(text)),
  );
  const packs = [...new Set(rows.map((r) => r.pack))];
  return { control, shown, packs };
}

export interface IPackNoteProps {
  pack: string;
}

// A row's DLC, in small print under its name.
export function PackNote({ pack }: IPackNoteProps) {
  return (
    <Typography variant="body2" color="text.secondary">
      <FormattedMessage id={`pages.database.craft.pack.${pack}`} />
    </Typography>
  );
}

export interface INameFiltersProps {
  control: ReturnType<typeof useNameFilter>["control"];
  packs: string[];
}

// The name field and the DLC select.
export function NameFilters({ control, packs }: INameFiltersProps) {
  const intl = useIntl();
  const label = (id: string) =>
    intl.formatMessage({ id: `pages.database.filter.${id}` });
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      sx={{ my: 3, flexWrap: "wrap" }}
      useFlexGap
    >
      <Controller
        name="text"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            size="small"
            label={label("text")}
            sx={{ minWidth: 220 }}
          />
        )}
      />
      <Controller
        name="pack"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            size="small"
            label={label("pack")}
            sx={{ minWidth: 180 }}
            slotProps={{
              inputLabel: { shrink: true },
              select: { displayEmpty: true },
            }}
          >
            <MenuItem value={ANY}>
              <FormattedMessage id="pages.database.filter.any" />
            </MenuItem>
            {packs.map((p) => (
              <MenuItem key={p} value={p}>
                <FormattedMessage id={`pages.database.craft.pack.${p}`} />
              </MenuItem>
            ))}
          </TextField>
        )}
      />
    </Stack>
  );
}
