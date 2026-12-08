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
    rename: "✏️ Nomini o'zgartirish",
    delete: "🗑 O'chirish",
    confirmDelete: "🗑 Ha, o'chirish",
    cancel: "❌ Yo'q",
  },

  shops: {
    regionsTitle: "Hududlarni tanlang:",
    addRegion: "➕ Hudud qo'shish",
    promptRegionName: "Hudud nomini kiriting. Bir nechtasini qo'shish uchun har birini alohida qatorga yozing:",
    nameEmpty: "❌ Nomi bo'sh bo'lishi mumkin emas.",
    regionsAdded: (added, total) => {
      if (added === 0) return "♻️ Barchasi allaqachon mavjud edi.";
      if (added === total) return `✅ ${added} ta hudud qo'shildi.`;
      return `✅ ${added} ta hudud qo'shildi. ${total - added} ta takrorlangani uchun o'tkazib yuborildi.`;
    },

    shopsTitle: "Do'konlarni tanlang:",
    addShop: "➕ Do'kon qo'shish",
    promptShopName: "Do'kon nomini kiriting. Bir nechtasini qo'shish uchun har birini alohida qatorga yozing:",
    shopsAdded: (added, total) => {
      if (added === 0) return "♻️ Barchasi allaqachon mavjud edi.";
      if (added === total) return `✅ ${added} ta do'kon qo'shildi.`;
      return `✅ ${added} ta do'kon qo'shildi. ${total - added} ta takrorlangani uchun o'tkazib yuborildi.`;
    },

    shopDetailTitle: (name) => `🏪 ${name}`,
    promptShopRename: "Yangi nomini kiriting:",
    shopRenamed: "✅ Nomi o'zgartirildi.",
    confirmDeleteShop: (name) => `🗑 "${name}" do'konini o'chirmoqchimisiz?`,
    shopDeleted: "🗑 Do'kon o'chirildi.",
    shopNotFound: "❌ Do'kon topilmadi.",
  },

  group: {
    onboardingPrompt:
      "🤖 Ishni boshlash uchun meni agentlar guruhiga a'zo sifatida qo'shing va admin qiling.\n\n" +
      "Shuningdek, @BotFather'da ushbu bot uchun maxfiylik rejimini o'chiring: /setprivacy -> botni tanlang -> Disable. " +
      "Aks holda men guruhdagi rasmlar tagidagi matnlarni ko'ra olmayman.\n\n" +
      "Meni guruhga qo'shishingiz bilan avtomatik ulanaman.",
    addGroup: "➕ Guruh qo'shish",
    linkedTitle: (title) => `🔗 Ulangan guruh: ${title}`,
    linkedAnnounce: (title) => `✅ Men "${title}" guruhiga ulandim.`,
    adminAnnounce: "✅ Men ushbu guruhda admin qilib tayinlandim.",
    changeGroup: "🔄 Guruhni almashtirish",
    confirmChangeGroupButton: "✅ Ha, almashtirish",
    confirmChangeGroup: (title) => `Hozirda "${title}" guruhi ulangan. Almashtirasizmi?`,
    changeConfirmed: "Guruh ulanishi bekor qilindi. Meni yangi guruhga qo'shing.",
  },
};
