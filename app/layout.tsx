import type { Metadata } from "next";
import localFont from "next/font/local";
import "./style.css";
import "./motion.css";
import { copy } from "./content";

// Separate unicode subsets keep the two alphabets optically consistent.
const display = localFont({src:"../node_modules/@fontsource/oranienbaum/files/oranienbaum-cyrillic-400-normal.woff2", variable:"--display", adjustFontFallback:false});
const figures = localFont({src:"../node_modules/@fontsource/oranienbaum/files/oranienbaum-latin-400-normal.woff2", variable:"--figures", adjustFontFallback:false});
const text = localFont({src:"../node_modules/@fontsource-variable/manrope/files/manrope-cyrillic-wght-normal.woff2",weight:"200 800", variable:"--text", adjustFontFallback:false});
const roman = localFont({src:"../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",weight:"200 800", variable:"--roman", adjustFontFallback:false});

export const metadata: Metadata = {
  title: copy.intro.join(" ") + " | " + copy.name,
  description: "Посмотрите примеры планировок и вариантов бани, уточните состав сметы и подготовьте текст запроса на строительство.",
  robots: { index: false, follow: false }
};
export default function Layout({children}: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" className={[display.variable,figures.variable,text.variable,roman.variable].join(" ")}><body>{children}</body></html>;
}
