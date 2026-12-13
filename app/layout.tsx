import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  DEFAULT_THEME_ID,
  THEME_STORAGE_KEY,
  allThemeVars,
  themes,
} from "@/lib/themes";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TypeReader",
  description: "Practice typing by typing through a book.",
};

// Runs before the page shows, so the saved theme is on from the first frame.
const themeSetup = `
(function () {
  try {
    var themes = ${JSON.stringify(allThemeVars())};
    var dark = ${JSON.stringify(
      themes.filter((theme) => theme.dark).map((theme) => theme.id),
    )};
    var id = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    if (!id || !themes[id]) id = ${JSON.stringify(DEFAULT_THEME_ID)};
    var vars = themes[id];
    var root = document.documentElement;
    for (var name in vars) root.style.setProperty(name, vars[name]);
    root.dataset.theme = id;
    root.style.colorScheme = dark.indexOf(id) === -1 ? "light" : "dark";
  } catch (error) {
    /* No storage? The default colors from globals.css still work. */
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <script dangerouslySetInnerHTML={{ __html: themeSetup }} />
        {children}
      </body>
    </html>
  );
}
