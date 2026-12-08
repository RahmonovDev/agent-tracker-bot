// Names for the "what is this user currently in the middle of doing"
// states we track per Telegram user_id. New multi-step flows (e.g. adding
// shops one by one) add their own constant here instead of a raw string.
export const States = {
  AWAITING_PASSWORD: "AWAITING_PASSWORD",
  AWAITING_REGION_NAME: "AWAITING_REGION_NAME",
  AWAITING_SHOP_NAME: "AWAITING_SHOP_NAME",
  AWAITING_SHOP_RENAME: "AWAITING_SHOP_RENAME",
};
