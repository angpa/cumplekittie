export type AvatarStyle = "bob" | "buns" | "ears" | "ears_buns";

export interface AvatarOption {
  id: AvatarStyle;
  label: string;
  hairColor: string;
  accent: string;
  outfit: "latex" | "denim";
}

export interface IslandGuest {
  name: string;
  avatar?: AvatarStyle | null;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: "bob",
    label: "Pelo corto",
    hairColor: "#23191e",
    accent: "#ff7aa8",
    outfit: "denim",
  },
  {
    id: "buns",
    label: "Rodetes",
    hairColor: "#f7a3b8",
    accent: "#ff9fc9",
    outfit: "latex",
  },
  {
    id: "ears",
    label: "Orejitas",
    hairColor: "#2c1d24",
    accent: "#ff7aa8",
    outfit: "latex",
  },
  {
    id: "ears_buns",
    label: "Orejitas y rodete",
    hairColor: "#ff9fc9",
    accent: "#e63973",
    outfit: "latex",
  },
];

export function normalizeAvatarStyle(
  value?: string | null
): AvatarStyle | null {
  if (
    value === "bob" ||
    value === "buns" ||
    value === "ears" ||
    value === "ears_buns"
  ) {
    return value;
  }
  return null;
}

export function getAvatarLabel(value?: string | null): string {
  const found = AVATAR_OPTIONS.find((opt) => opt.id === value);
  return found ? found.label : "Automático";
}
