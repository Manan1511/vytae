// Health goals on the home page. Their icons are drawings, so they stay in code; the copy around them is edited
// in the admin (app/content/sections.ts).

export const GOALS = [
  { key: "sleep", label: "Sleep", icon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z", note: "" },
  {
    key: "focus",
    label: "Focus",
    icon: "M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    note: "Soon",
  },
  { key: "gut", label: "Gut", icon: "M8 3v5c0 2 2 3 4 3s4 1 4 3v1c0 3-2 6-6 6M8 8c-2 0-3 1-3 3", note: "Soon" },
] as const;

export type GoalKey = (typeof GOALS)[number]["key"];
