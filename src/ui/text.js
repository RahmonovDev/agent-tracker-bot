// Every piece of text the bot sends to users lives here, grouped by
// feature. Handlers/flows import TEXT instead of writing strings inline,
// so wording/emoji can be changed in one place without touching logic.
export const TEXT = {
  system: {
    privateOnly: "Bu amalni mening shaxsiy chatimda bajaring.",
  },

  auth: {
    promptPassword: "🔐 Parolni kiriting:",
    wrongPassword: "❌ Noto'g'ri parol.",
    loginSuccess: "✅ Admin sifatida tizimga kirdingiz.",
    logoutSuccess: "👋 Tizimdan chiqdingiz.",
    logoutNotLoggedIn: "Siz tizimga kirmagansiz.",
    whoamiAdmin: "Siz admin sifatida tizimga kirgansiz.",
    whoamiNotAdmin: "Siz tizimga kirmagansiz.",
  },

  menu: {
    title: "Kerakli bo'limni tanlang:",
    shops: "Do'konlar",
    reports: "Hisobotlar",
    settings: "Sozlamalar",
    agents: "Agentlar",
    comingSoon: "🚧 Bu bo'lim hali tayyor emas.",
  },

  buttons: {
    back: "⬅️ Orqaga",
    prevPage: "◀️",
    nextPage: "▶️",
  },

  shops: {
    regionsTitle: "Hududlarni tanlang:",
    addRegion: "➕ Hudud qo'shish",
    promptRegionName: "Hudud nomini kiriting:",
    regionAdded: "✅ Hudud qo'shildi.",
    nameEmpty: "❌ Nomi bo'sh bo'lishi mumkin emas.",
  },
};
