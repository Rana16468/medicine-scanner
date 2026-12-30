export const bn = (v: string | number) => String(v).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const validDate = (v?: string) => {
  if (!v) return null;
  const date = new Date(v);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (v?: string) => {
  const date = validDate(v);
  return date
    ? date.toLocaleDateString("en-BD", {
        dateStyle: "medium",
        timeZone: "Asia/Dhaka",
      })
    : "—";
};

export const formatDateTime = (v?: string) => {
  const date = validDate(v);
  return date
    ? date.toLocaleString("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Dhaka",
      })
    : "—";
};

export const formatBDT = (n: number) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(n);

export const doseText = (frequency = "") => {
  const parts = frequency.split("+").map((p) => p.trim());
  const labels =
    parts.length === 3 ? ["সকাল", "দুপুর", "রাত"] : parts.length === 4 ? ["সকাল", "দুপুর", "বিকাল", "রাত"] : null;
  if (!labels) return "";
  return labels.map((l, i) => (parts[i] !== "0" ? `${l} ${bn(parts[i])}` : null)).filter(Boolean).join(", ");
};

export const mealText = (meal?: string | null) =>
  meal === "AFTER_MEAL" ? "খাবারের পরে" : meal === "BEFORE_MEAL" ? "খাবারের আগে" : (meal ?? "");

export const durationText = (duration?: string | null) => {
  if (!duration) return "";
  const text = bn(duration).replace(/days?/i, "দিন").replace(/weeks?/i, "সপ্তাহ").replace(/months?/i, "মাস");
  return /^\d+$/.test(duration) ? `${text} দিন` : text;
};

export const toWhatsAppPhone = (phone: string): string | null => {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (/^01\d{9}$/.test(d)) return `880${d.slice(1)}`;
  return d.length >= 8 && d.length <= 15 && !d.startsWith("0") ? d : null;
};
