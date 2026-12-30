// Generated from tokens/tokens.json. Do not edit.
/** The themes to choose from. `ground` and `main` are enough to draw a small picture of one: light first, then dark. */
export const THEMES = {
  default: { name: "Default", about: "Clear blue on cool grey", opens: "light", ground: ["#F5F6F8", "#151515"], main: ["#2E6AFF", "#2E6AFF"], edge: ["#CDD1DB", "#4C4C4B"] },
  sand: { name: "Sand", about: "Warm paper and quiet clay", opens: "light", ground: ["#F9F6F1", "#151311"], main: ["#85502F", "#945E3D"], edge: ["#D6D0C7", "#504D48"] },
  ocean: { name: "Ocean", about: "Cool and clear, a deeper blue", opens: "light", ground: ["#F2F7FA", "#0F1518"], main: ["#0577A1", "#017FAB"], edge: ["#C8D3D8", "#434F55"] },
  forest: { name: "Forest", about: "Calm green, made for the dark", opens: "dark", ground: ["#F3F8F5", "#101512"], main: ["#167645", "#247F4D"], edge: ["#CBD3CE", "#45504A"] },
  grape: { name: "Grape", about: "Lively violet on a soft ground", opens: "light", ground: ["#F7F5FA", "#151317"], main: ["#823ED2", "#8B48DD"], edge: ["#D3CFD9", "#4F4B54"] },
  terminal: { name: "Terminal", about: "Bright green on black, with code-like titles", opens: "dark", ground: ["#F6F7F5", "#141413"], main: ["#156E0D", "#95EA8C"], edge: ["#D0D1CF", "#4D4D4C"] },
  editorial: { name: "Editorial", about: "Black on warm white, with serif titles", opens: "light", ground: ["#F9F6F0", "#141412"], main: ["#201F1D", "#ECEBE8"], edge: ["#D6D1C4", "#4E4D4A"] },
} as const
export type ThemeId = keyof typeof THEMES
