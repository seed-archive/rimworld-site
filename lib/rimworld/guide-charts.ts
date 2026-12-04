import type { ChartSpec } from "@seed-archive/ui/chart-spec";

import charts from "./guide-charts.json";

// The guides' charts, written by the RimWorld generator into
// `guide-charts.json` (docs/guides.md → Charts), one entry a chart key. Every
// word is a message id under `archive.guideChart.<key>`; a number row is
// printed in the page's language, through the chart's `row` message when it
// has one.
export type GuideChartData = {
  kind: ChartSpec["kind"];
  format: ChartSpec["format"];
  title: string;
  label: string;
  axis: string;
  labelPosition: "left" | "above";
  row: string | null;
  labels: (number | string)[];
  series: { label: string; values: number[] }[];
  marks: { value: number; label: string }[];
};

export const GUIDE_CHARTS = charts as Record<string, GuideChartData>;

// A chart's place in a guide's Markdown: `<!-- widget:KEY -->` on a line of
// its own, which Markdown keeps as it is in the HTML.
export const WIDGET_MARK = /<!-- widget:(\w+) -->/;

// A guide's HTML cut at its marks: the text before, between and after them,
// and the key of each mark in order.
export function splitAtWidgets(html: string) {
  const parts = html.split(new RegExp(WIDGET_MARK, "g"));
  return {
    texts: parts.filter((_, at) => at % 2 === 0),
    keys: parts.filter((_, at) => at % 2 === 1),
  };
}

export const chartMessage = (key: string, id: string) =>
  `archive.guideChart.${key}.${id}`;
