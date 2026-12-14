// Names for the "what is this user currently in the middle of doing"
// states we track per Telegram user_id. New multi-step flows (e.g. adding
// shops one by one) add their own constant here instead of a raw string.
export const States = {
  AWAITING_PASSWORD: "AWAITING_PASSWORD",
  AWAITING_REGION_NAME: "AWAITING_REGION_NAME",
  AWAITING_SHOP_NAME: "AWAITING_SHOP_NAME",
  AWAITING_SHOP_RENAME: "AWAITING_SHOP_RENAME",
  AWAITING_REGION_RENAME: "AWAITING_REGION_RENAME",
  AWAITING_SUMMARY_TIME: "AWAITING_SUMMARY_TIME",
  // Not routed through stateRouter.js -- resolved by a button tap
  // (handlers/visits.js), not by typing text. Still stored the same way
  // so we can tell whose pending pick a button press belongs to.
  AWAITING_SHOP_PICK: "AWAITING_SHOP_PICK",
};
