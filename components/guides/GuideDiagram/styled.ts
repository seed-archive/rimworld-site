import { styled } from "@mui/material/styles";

// A diagram and its caption, under the section it explains.
export const StyledFigure = styled("figure")(({ theme }) => ({
  margin: 0,
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1.5),
  "& figcaption": {
    ...theme.typography.body2,
    color: theme.palette.text.secondary,
  },
}));

// A drawing keeps its own size at most and shrinks to a narrow screen.
export const StyledSvg = styled("svg")(({ theme }) => ({
  display: "block",
  maxWidth: "100%",
  height: "auto",
  fontFamily: theme.typography.fontFamily,
}));

// A plan's legend: a swatch and its words, wrapping on a narrow screen.
export const StyledLegend = styled("ul")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(1, 2),
  margin: 0,
  padding: 0,
  listStyle: "none",
  ...theme.typography.body2,
  "& li": {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
    marginBottom: 0,
  },
}));
