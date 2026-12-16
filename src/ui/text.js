// Every piece of text the bot sends to users lives here, grouped by
// feature. Handlers/flows import TEXT instead of writing strings inline,
// so wording/emoji can be changed in one place without touching logic.
export const TEXT = {
  system: {
    privateOnly: "Bu amalni mening shaxsiy chatimda bajaring.",
  },

  auth: {
    promptPassword: "🔐 Parolni kiriting:",
    alreadyLoggedIn: "Siz allaqachon tizimga kirgansiz.",
    wrongPassword: "❌ Noto'g'ri parol.",
    loginLocked: "⏳ Juda ko'p noto'g'ri urinish. Birozdan so'ng qayta urinib ko'ring.",
    loginSuccess: "✅ Admin sifatida tizimga kirdingiz.",
    logoutSuccess: "👋 Tizimdan chiqdingiz.",
    logoutNotLoggedIn: "Siz tizimga kirmagansiz.",
  },

  menu: {
    title: "Kerakli bo'limni tanlang: 👇",
    shops: "🏪Do'konlar",
    reports: "📃Hisobotlar",
    settings: "⚙️Sozlamalar",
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
    cancelPrompt: "❌ Bekor qilish",
    noneOfThese: "❌ Hech biri emas",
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
    promptRegionRename: "Hududning yangi nomini kiriting:",
    regionRenamed: "✅ Hudud nomi o'zgartirildi.",
    confirmDeleteRegion: (name, shopCount) =>
      shopCount > 0
        ? `⚠️ "${name}" hududini o'chirsangiz, undagi ${shopCount} ta do'kon ham o'chib ketadi. Davom etasizmi?`
        : `🗑 "${name}" hududini o'chirmoqchimisiz?`,
    regionDeleted: "🗑 Hudud o'chirildi.",
    regionNotFound: "❌ Hudud topilmadi.",

    shopsTitle: (regionName) => `📍 ${regionName}`,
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
      "🤖 Ishni boshlash uchun quyidagi tugma orqali meni agentlar guruhingizga qo'shing va admin qiling. (Havola 5 daqiqa amal qiladi.)",
    addToGroupButton: "➕ Guruhga qo'shish",
    awaitingAdminPrompt: (title) =>
      `🤖 Men "${title}" guruhiga qo'shildim, lekin hali admin emasman. Iltimos, meni ushbu guruhda admin qiling.`,
    setupComplete: "✅ Men guruhga ulandim va admin qilindim. Endi botdan foydalanishingiz mumkin.",
    removedReminder: "⚠️ Men guruhdan olib tashlandim. Davom etish uchun meni qaytadan guruhga qo'shing va admin qiling.",
    linkTokenInvalid:
      "❌ Bu havola eskirgan yoki noto'g'ri, shuning uchun guruhdan chiqib ketaman. Sozlamalardan yangi havola oling va qaytadan urinib ko'ring.",
    alreadyLinkedElsewhere:
      "❌ Men allaqachon boshqa guruhga ulanganman, shuning uchun bu yerdan chiqib ketaman. Guruhni almashtirish uchun sozlamalardan foydalaning.",
    linkedTitle: (title) => `🔗 Ulangan guruh: ${title}`,
    changeGroup: "🔄 Guruhni almashtirish",
    confirmChangeGroupButton: "✅ Ha, almashtirish",
    confirmChangeGroup: (title) => `Hozirda "${title}" guruhi ulangan. Almashtirasizmi?`,
    summaryTimeLine: (time) => `⏰ Kunlik hisobot vaqti: ${time}`,
    changeSummaryTime: "⏰ Hisobot vaqtini o'zgartirish",
    promptSummaryTime: "⏰ Yangi vaqtni HH:MM ko'rinishida kiriting (masalan, 18:10):",
    invalidSummaryTime: "❌ Noto'g'ri format. Vaqtni HH:MM ko'rinishida kiriting (masalan, 18:10).",
    summaryTimeChanged: "✅ Hisobot vaqti o'zgartirildi.",
  },

  visits: {
    notEnoughPhotos: "❌ Tashrifni hisobga olish uchun kamida 4 ta rasmni BITTA albom qilib, birga yuboring.",
    noCaption: "❓ Iltimos, rasmlarga do'kon nomini caption qilib yozing.",
    noMatch: (caption) => `❌ "${caption}" nomli do'kon topilmadi. Nomini tekshirib qayta urinib ko'ring.`,
    pickShop: "Qaysi do'konni nazarda tutdingiz?",
    pickNone: "❌ Do'kon topilmadi. Caption'ni tekshirib, rasmlarni qaytadan yuboring.",
    notForYou: "Bu tanlov sizga tegishli emas.",
    pickExpired: "Bu so'rov eskirgan. Rasmlarni qayta yuboring.",
    duplicateBatch: "♻️ Bu rasmlar oldin hisobga olingan.",
    alreadyVisitedToday: (shopName) =>
      `♻️ Siz bugun "${shopName}" do'koniga allaqachon tashrif buyurgansiz. Qayta hisoblanmaydi.`,
  },

  reports: {
    title: (dateLabel) => `📊 Hisobot — ${dateLabel}`,
    regionsIntro: "📍 Hududlar bo'yicha tashrif buyurilgan do'konlar: \n",
    noRegions: "📭 Hozircha faol hudud yo'q.",
    agentsIntro: "👥 Agentlar bo'yicha (shu kundagi tashrif buyurilgan do'konlar soni, batafsil ma'lumot uchun bosing): 🔽🔽🔽",
    noAgents: "📭 Hozircha hech qanday agent yo'q.",
    regionLine: (name, visited, total) => `${name}: ${total} ta do'kondan ${visited} tasiga tashrif qilindi`,
    agentButtonLabel: (name, count) => `${name} (${count})`,
    agentDetailTitle: (name, dateLabel) => `👤 ${name} — ${dateLabel}`,
    agentNotFound: "❌ Agent topilmadi.",
    noVisitsOnDate: "📭 Bu kunda hech qanday tashrif yo'q.",
    visitLine: (shopName, time, link) =>
      link ? `🏪 ${shopName} — ${time} (<a href="${link}">🔗 Rasm</a>)` : `🏪 ${shopName} — ${time} (havola yo'q)`,
    dailySummaryTitle: (dateLabel) => `📊 Kunlik hisobot — ${dateLabel}`,
    agentSummaryLine: (name, count) => `${name} — ${count} ta do'kon`,
  },
};
