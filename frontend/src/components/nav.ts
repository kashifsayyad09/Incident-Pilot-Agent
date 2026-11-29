export const NAV_ITEMS = [
  { href: "/", label: "Overview", short: "Overview", glyph: "◈" },
  { href: "/dashboard", label: "Dashboard", short: "Dashboard", glyph: "▦" },
  { href: "/investigation", label: "Investigation", short: "Investigate", glyph: "⌖" },
  { href: "/decision-lab", label: "Decision Lab", short: "Lab", glyph: "◇" },
  { href: "/reports", label: "Reports", short: "Reports", glyph: "▤" },
] as const;

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
