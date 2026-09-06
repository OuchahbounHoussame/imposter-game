export const COLORS = {
  ink: "var(--color-ink, #0F1115)",
  panel: "var(--color-panel, #1A1D24)",
  panelSoft: "var(--color-panel-soft, #22262F)",
  gold: "var(--color-gold, #C9A15A)",
  goldSoft: "var(--color-gold-soft, #E4C98A)",
  cream: "var(--color-cream, #EDE6D6)",
  muted: "var(--color-muted, #8B8F9A)",
  redStamp: "var(--color-red-stamp, #A64B4B)",
  greenStamp: "var(--color-green-stamp, #5C8B5C)",
  hairline: "var(--color-hairline, #33363F)",
};

export const DISPLAY_FONT = "'Amiri', 'Traditional Arabic', Georgia, serif";
export const BODY_FONT = "'Segoe UI', Tahoma, 'Noto Sans Arabic', sans-serif";

export const CATEGORIES = {
  "مهن": ["طبيب", "مهندس", "معلم", "طباخ", "شرطي", "محامي", "ممرض", "نجار", "حلاق", "صياد", "مصور", "فلاح"],
  "فواكه": ["تفاح", "موز", "برتقال", "عنب", "فراولة", "أناناس", "بطيخ", "كيوي", "مانجو", "رمان", "تين", "خوخ"],
  "بلدان": ["المغرب", "مصر", "فرنسا", "إسبانيا", "تركيا", "اليابان", "البرازيل", "كندا", "ألمانيا", "إيطاليا", "الصين", "السعودية"],
  "حيوانات": ["أسد", "فيل", "قط", "كلب", "حصان", "جمل", "نمر", "دب", "أرنب", "ذئب", "غزال", "طاووس"],
  "أكلات مغربية": ["كسكس", "طاجين", "رفيسة", "حريرة", "بسطيلة", "مسمن", "رغايف", "طنجية", "زعلوك", "شباكية", "سلو", "بغرير"],
  "رياضة": ["كرة القدم", "كرة السلة", "التنس", "السباحة", "الملاكمة", "الجري", "الغولف", "الرماية", "التزلج", "الجودو", "الرجبي"],
};

export const CHARACTERS = {
  STRANGER: {
    id: "stranger",
    name: "الغريب",
    color: "#C9A15A",
  },
  DESERT_FROG: {
    id: "frog",
    name: "الضفدع الصحراوي",
    color: "#E4C98A",
  },
  JEWEL_BEETLE: {
    id: "beetle",
    name: "Jewel Beetle",
    color: "#C9A15A",
  },
};

export const CAT_NAMES = Object.keys(CATEGORIES);
