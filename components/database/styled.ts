"use client";

// A client module: MUI's `styled` runs in the browser; a server page renders
// these with its rows as children.
import Table from "@mui/material/Table";
import { styled } from "@mui/material/styles";

// A group page's table: every DLC section is a table of its own, so the
// columns are fixed, not fitted to each section's things, and a cell's
// content starts at its top, so the sections' columns line up (the owner,
// 2026-11-30).
export const StyledGroupTable = styled(Table)({
  tableLayout: "fixed",
  "& td": { verticalAlign: "top" },
  "& th:first-of-type": { width: "30%" },
});
