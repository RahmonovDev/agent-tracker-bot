// Every piece of text the bot sends to users lives here. Command files
// import from this instead of writing strings inline, so wording/emoji
// can be changed in one place without touching any logic.
export const messages = {
  privateOnly: "Please message me privately to do that.",

  loginAskPassword: "🔑 Please send me the admin password.",
  loginWrongPassword: "❌ Wrong password.",
  loginSuccess: "✅ Logged in as admin.",

  logoutSuccess: "👋 Logged out.",
  logoutNotLoggedIn: "You're not logged in.",

  whoamiAdmin: "You are logged in as admin.",
  whoamiNotAdmin: "You are not logged in.",
};
