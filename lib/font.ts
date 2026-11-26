import { Manrope } from "next/font/google";

// The archive's font, for the section's layout and its page of an unknown
// address, which brings its own document.
export const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-manrope",
});
