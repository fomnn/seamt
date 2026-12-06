export const CHEATSHEET_THEME_KEYS = ["blue", "purple", "teal", "amber", "rose", "mono"] as const

export type CheatsheetThemeKey = (typeof CHEATSHEET_THEME_KEYS)[number]

export const CHEATSHEET_MODE_KEYS = ["light", "dark"] as const

export type CheatsheetMode = (typeof CHEATSHEET_MODE_KEYS)[number]

export type CheatsheetTheme = {
  key: CheatsheetThemeKey
  labelKey: string
  swatch: string
  variables: Record<string, string>
  darkVariables: Record<string, string>
}

type ThemePalette = {
  accent: string
  accentSoft: string
  heading: string
  border: string
  codeBackground: string
  codeText: string
  tableHead: string
}

function lightThemeVariables({
  accent,
  accentSoft,
  heading,
  border,
  codeBackground,
  codeText,
  tableHead,
}: ThemePalette): Record<string, string> {
  return {
    "--cheat-accent": accent,
    "--cheat-accent-soft": accentSoft,
    "--cheat-heading": heading,
    "--cheat-text": "#1f2937",
    "--cheat-muted": "#4b5563",
    "--cheat-border": border,
    "--cheat-surface": "#ffffff",
    "--cheat-doc-bg": "#ffffff",
    "--cheat-section-bg": accentSoft,
    "--cheat-code-bg": codeBackground,
    "--cheat-code-text": codeText,
    "--cheat-table-head": tableHead,
  }
}

function darkThemeVariables({
  accent,
  accentSoft,
  heading,
  border,
  codeBackground,
  codeText,
  tableHead,
}: ThemePalette): Record<string, string> {
  return {
    "--cheat-accent": accent,
    "--cheat-accent-soft": accentSoft,
    "--cheat-heading": heading,
    "--cheat-text": "#e5e7eb",
    "--cheat-muted": "#9ca3af",
    "--cheat-border": border,
    "--cheat-surface": "#111827",
    "--cheat-doc-bg": "#0b1120",
    "--cheat-section-bg": accentSoft,
    "--cheat-code-bg": codeBackground,
    "--cheat-code-text": codeText,
    "--cheat-table-head": tableHead,
  }
}

export const cheatsheetThemes: CheatsheetTheme[] = [
  {
    key: "blue",
    labelKey: "pages.cheatsheet.print.themes.blue",
    swatch: "#2563eb",
    variables: lightThemeVariables({
      accent: "#2563eb",
      accentSoft: "#eff6ff",
      heading: "#1e3a8a",
      border: "#bfdbfe",
      codeBackground: "#f8fafc",
      codeText: "#0f172a",
      tableHead: "#eff6ff",
    }),
    darkVariables: darkThemeVariables({
      accent: "#93c5fd",
      accentSoft: "#172554",
      heading: "#dbeafe",
      border: "#1e3a8a",
      codeBackground: "#0f172a",
      codeText: "#e2e8f0",
      tableHead: "#1e293b",
    }),
  },
  {
    key: "purple",
    labelKey: "pages.cheatsheet.print.themes.purple",
    swatch: "#7c3aed",
    variables: lightThemeVariables({
      accent: "#6d28d9",
      accentSoft: "#f5f3ff",
      heading: "#4c1d95",
      border: "#ddd6fe",
      codeBackground: "#faf5ff",
      codeText: "#2e1065",
      tableHead: "#f5f3ff",
    }),
    darkVariables: darkThemeVariables({
      accent: "#c4b5fd",
      accentSoft: "#2e1065",
      heading: "#ede9fe",
      border: "#4c1d95",
      codeBackground: "#1e1b4b",
      codeText: "#ede9fe",
      tableHead: "#2e1065",
    }),
  },
  {
    key: "teal",
    labelKey: "pages.cheatsheet.print.themes.teal",
    swatch: "#0d9488",
    variables: lightThemeVariables({
      accent: "#0f766e",
      accentSoft: "#f0fdfa",
      heading: "#134e4a",
      border: "#99f6e4",
      codeBackground: "#f0fdfa",
      codeText: "#042f2e",
      tableHead: "#ccfbf1",
    }),
    darkVariables: darkThemeVariables({
      accent: "#5eead4",
      accentSoft: "#042f2e",
      heading: "#ccfbf1",
      border: "#115e59",
      codeBackground: "#042f2e",
      codeText: "#ccfbf1",
      tableHead: "#134e4a",
    }),
  },
  {
    key: "amber",
    labelKey: "pages.cheatsheet.print.themes.amber",
    swatch: "#d97706",
    variables: lightThemeVariables({
      accent: "#b45309",
      accentSoft: "#fffbeb",
      heading: "#78350f",
      border: "#fcd34d",
      codeBackground: "#fffbeb",
      codeText: "#451a03",
      tableHead: "#fef3c7",
    }),
    darkVariables: darkThemeVariables({
      accent: "#fcd34d",
      accentSoft: "#451a03",
      heading: "#fef3c7",
      border: "#78350f",
      codeBackground: "#451a03",
      codeText: "#fef3c7",
      tableHead: "#78350f",
    }),
  },
  {
    key: "rose",
    labelKey: "pages.cheatsheet.print.themes.rose",
    swatch: "#e11d48",
    variables: lightThemeVariables({
      accent: "#be123c",
      accentSoft: "#fff1f2",
      heading: "#881337",
      border: "#fecdd3",
      codeBackground: "#fff1f2",
      codeText: "#4c0519",
      tableHead: "#ffe4e6",
    }),
    darkVariables: darkThemeVariables({
      accent: "#fda4af",
      accentSoft: "#4c0519",
      heading: "#ffe4e6",
      border: "#881337",
      codeBackground: "#4c0519",
      codeText: "#ffe4e6",
      tableHead: "#881337",
    }),
  },
  {
    key: "mono",
    labelKey: "pages.cheatsheet.print.themes.mono",
    swatch: "#111827",
    variables: lightThemeVariables({
      accent: "#111827",
      accentSoft: "#f3f4f6",
      heading: "#111827",
      border: "#d1d5db",
      codeBackground: "#f3f4f6",
      codeText: "#111827",
      tableHead: "#e5e7eb",
    }),
    darkVariables: darkThemeVariables({
      accent: "#e5e7eb",
      accentSoft: "#1f2937",
      heading: "#f9fafb",
      border: "#374151",
      codeBackground: "#111827",
      codeText: "#f3f4f6",
      tableHead: "#1f2937",
    }),
  },
]

export const defaultCheatsheetTheme: CheatsheetThemeKey = "blue"
export const defaultCheatsheetMode: CheatsheetMode = "light"

export function isCheatsheetTheme(value: unknown): value is CheatsheetThemeKey {
  return typeof value === "string" && (CHEATSHEET_THEME_KEYS as readonly string[]).includes(value)
}

export function isCheatsheetMode(value: unknown): value is CheatsheetMode {
  return typeof value === "string" && (CHEATSHEET_MODE_KEYS as readonly string[]).includes(value)
}

export function getCheatsheetTheme(value: unknown): CheatsheetTheme {
  return cheatsheetThemes.find((theme) => theme.key === value) ?? cheatsheetThemes[0]!
}
