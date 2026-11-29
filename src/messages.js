// Every piece of text the bot sends to users lives here. Command files
// import from this instead of writing strings inline, so wording/emoji
// can be changed in one place without touching any logic.
export const messages = {
  privateOnly: "Please message me privately to do that.",

  loginUsage: "Usage: /login <password>",
  loginWrongPassword: "❌ Wrong password.",
  loginSuccess: "✅ Logged in as admin.",

  logoutSuccess: "👋 Logged out.",

  whoamiAdmin: "You are logged in as admin.",
  whoamiNotAdmin: "You are not logged in.",
};
