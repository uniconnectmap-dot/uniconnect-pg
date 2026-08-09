// Legacy data stores plain CSS colour names; map them to the refined palette
// so markers stay meaningful but sit well on the monochrome map.
export const UNIVERSITY_COLORS = {
  red: "#e0234e",
  blue: "#2563eb",
  green: "#0e9f6e",
  purple: "#7c3aed",
  black: "#191722",
  darkorange: "#ea7317",
  orange: "#ea7317",
};

export function universityColor(item) {
  return UNIVERSITY_COLORS[item.colour] || item.colour || "#7c3aed";
}
