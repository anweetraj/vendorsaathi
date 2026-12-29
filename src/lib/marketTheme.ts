export interface CartStyle {
  awningA: string;
  awningB: string;
  body: string;
  badgeBg: string;
  badgeText: string;
  chipBg: string;
  tagline: string;
  signText: string;
  hasSteam: boolean;
  emojiLabel: string;
}

export const CART_STYLES: Record<string, CartStyle> = {
  "Street Food": {
    awningA: "#E85D04",
    awningB: "#FFF9EE",
    body: "#FFB800",
    badgeBg: "#E85D04",
    badgeText: "#FFFFFF",
    chipBg: "#FFE8D6",
    tagline: "Hot dosas, idlis & chaat carts",
    signText: "TIFFIN & CHAAT",
    hasSteam: true,
    emojiLabel: "Tiffin",
  },
  Vegetables: {
    awningA: "#10B981",
    awningB: "#FFF9EE",
    body: "#34D399",
    badgeBg: "#10B981",
    badgeText: "#FFFFFF",
    chipBg: "#D1FAE5",
    tagline: "Fresh farm greens & daily produce",
    signText: "FRESH GREENS",
    hasSteam: false,
    emojiLabel: "Greens",
  },
  "Tea & Snacks": {
    awningA: "#9A3412",
    awningB: "#FDE68A",
    body: "#E85D04",
    badgeBg: "#9A3412",
    badgeText: "#FFF9EE",
    chipBg: "#FEF3C7",
    tagline: "Filter kaapi, cutting chai & buns",
    signText: "FILTER KAAPI",
    hasSteam: true,
    emojiLabel: "Chai",
  },
  Flowers: {
    awningA: "#FFB800",
    awningB: "#FFF9EE",
    body: "#F472B6",
    badgeBg: "#FFB800",
    badgeText: "#1F1A17",
    chipBg: "#FCE7F3",
    tagline: "Mallige, marigold & festive garlands",
    signText: "PUSHPA STALL",
    hasSteam: false,
    emojiLabel: "Flowers",
  },
  Handicrafts: {
    awningA: "#3B82F6",
    awningB: "#FFF9EE",
    body: "#93C5FD",
    badgeBg: "#3B82F6",
    badgeText: "#FFFFFF",
    chipBg: "#DBEAFE",
    tagline: "Channapatna toys, clay & handmade art",
    signText: "CRAFT CART",
    hasSteam: false,
    emojiLabel: "Crafts",
  },
  Repairs: {
    awningA: "#1F1A17",
    awningB: "#FFB800",
    body: "#CBD5E1",
    badgeBg: "#1F1A17",
    badgeText: "#FFB800",
    chipBg: "#E2E8F0",
    tagline: "Footwear, bags, locks & quick fixes",
    signText: "REPAIR BAY",
    hasSteam: false,
    emojiLabel: "Repairs",
  },
};

export function getCartStyle(category: string): CartStyle {
  return CART_STYLES[category] ?? CART_STYLES["Street Food"];
}

export const HERO_CART_TABS = [
  "Street Food",
  "Vegetables",
  "Tea & Snacks",
  "Flowers",
  "Handicrafts",
] as const;

export const GRIEVANCE_ISSUE_CHIPS = [
  {
    value: "Eviction/Harassment",
    label: "Eviction Threat",
    bg: "#FEE2E2",
  },
  {
    value: "Water/Power",
    label: "Water / Electricity",
    bg: "#DBEAFE",
  },
  {
    value: "Licensing Delay",
    label: "Licensing Delay",
    bg: "#FEF3C7",
  },
  {
    value: "Bribe Report",
    label: "Harassment / Bribe",
    bg: "#FFEDD5",
  },
] as const;
