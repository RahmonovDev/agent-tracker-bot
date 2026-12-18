// Fuzzy-matches a photo caption against the shop list, so typos in the
// caption still find the right shop.
import Fuse from "fuse.js";

const MATCH_THRESHOLD = 0.4;

/**
 * @param {string} caption
 * @param {{ id: number, name: string }[]} shops
 * @returns {{ id: number, name: string }[]} plausible shops, best match first.
 * Empty if nothing is close enough.
 */
export function matchShops(caption, shops) {
  const fuse = new Fuse(shops, { keys: ["name"], threshold: MATCH_THRESHOLD });
  return fuse.search(caption).map((result) => result.item);
}

function normalize(text) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * @param {string} caption
 * @param {{ id: number, name: string }[]} shops
 * @returns {{ id: number, name: string } | undefined} the one shop whose
 * name matches the caption exactly (ignoring case and extra whitespace),
 * if exactly one does. A correctly-typed caption should confirm the
 * visit right away instead of still asking the agent to pick.
 */
export function findExactShop(caption, shops) {
  const target = normalize(caption);
  const exact = shops.filter((shop) => normalize(shop.name) === target);
  return exact.length === 1 ? exact[0] : undefined;
}
