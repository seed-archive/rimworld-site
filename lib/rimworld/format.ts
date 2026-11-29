import type { IntlShape } from "react-intl";

// A number with its sign, none on zero.
export const signed = { signDisplay: "exceptZero" } as const;

// A modifier's value as the game shows it: a factor as a percent after ×, an
// offset with its sign in the stat's style (the game's `ToStringStyle`).
export function value(
  intl: IntlShape,
  op: string,
  v: number,
  style = "FloatTwo",
) {
  if (op === "×") {
    return `×${intl.formatNumber(v, { style: "percent" })}`;
  }
  if (style.startsWith("Percent")) {
    return intl.formatNumber(v, { ...signed, style: "percent" });
  }
  if (style.startsWith("Temperature")) {
    return intl.formatNumber(v, { ...signed, style: "unit", unit: "celsius" });
  }
  const digits = style === "FloatOne" ? 1 : style === "Integer" ? 0 : 2;
  return intl.formatNumber(v, { ...signed, maximumFractionDigits: digits });
}
