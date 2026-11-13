export const locale = {
  ar: {
    brand: "جامعتي",
    tagline: "كل وثائقك الجامعية في مكان واحد",
    home: "الرئيسية",
    library: "مكتبة الوثائق",
    about: "عن المنصة",
    dashboard: "فضاء الطالب",
    search: "ابحث عن الوثيقة أو الملف الذي تحتاجه...",
  },
};
export const t = locale.ar;
export const date = (value: string) =>
  new Date(value).toLocaleDateString("ar-DZ", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
export const size = (bytes: number) =>
  bytes > 1024 * 1024
    ? (bytes / 1024 / 1024).toFixed(1) + " MB"
    : Math.max(1, Math.round(bytes / 1024)) + " KB";
