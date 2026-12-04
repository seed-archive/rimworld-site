import { ChartBlock } from "@seed-archive/ui/chart";
import { chartSpec, type ChartSpec } from "@seed-archive/ui/chart-spec";
import { count, share } from "@seed-archive/ui/numbers";

import { serverFormat } from "@/lib/i18n/server";
import { chartMessage, GUIDE_CHARTS } from "@/lib/rimworld/guide-charts";

// A value as the chart's format prints it, in the page's language.
function printer(format: ChartSpec["format"], lang: string) {
  const plain = new Intl.NumberFormat(lang);
  const tenths = new Intl.NumberFormat(lang, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return (value: number) =>
    format === "share"
      ? share(value, lang)
      : format === "count"
        ? count(value, lang)
        : format === "roll"
          ? tenths.format(value)
          : plain.format(value);
}

// A guide's chart by its key (docs/guides.md → Charts): the chart over its
// table, the table in the HTML for search and for a reader without
// JavaScript. A key with no chart draws nothing.
export function GuideChart(props: { name: string; lang: string }) {
  const { name, lang } = props;
  const data = GUIDE_CHARTS[name];
  if (!data) {
    return null;
  }
  const text = (id: string, values?: Record<string, string>) =>
    serverFormat(lang, chartMessage(name, id), values);
  const number = new Intl.NumberFormat(lang);
  const labels = data.labels.map((label) =>
    typeof label === "string"
      ? text(label)
      : data.row
        ? text(data.row, { value: number.format(label) })
        : number.format(label),
  );
  const series = data.series.map((row) => ({
    label: text(row.label),
    values: row.values,
  }));
  const marks = data.marks.map((mark) => ({
    value: mark.value,
    label: text(mark.label),
  }));
  const spec = chartSpec(
    {
      kind: data.kind,
      format: data.format,
      title: text(data.title),
      label: text(data.label),
      axis: text(data.axis),
      labelPosition: data.labelPosition,
      labels,
      series,
      marks,
      locale: lang,
    },
    { named: {} },
  );
  const print = printer(data.format, lang);
  return (
    <ChartBlock spec={spec}>
      <table>
        <thead>
          <tr>
            <th>{spec.axis}</th>
            {series.map((row) => (
              <th key={row.label}>{row.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, at) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {series.map((row) => (
                <td key={row.label}>{print(row.values[at])}</td>
              ))}
            </tr>
          ))}
          {marks.map((mark) => (
            <tr key={mark.label}>
              <th scope="row">{mark.label}</th>
              <td colSpan={series.length}>{print(mark.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ChartBlock>
  );
}
