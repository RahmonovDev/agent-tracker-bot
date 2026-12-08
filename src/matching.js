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
