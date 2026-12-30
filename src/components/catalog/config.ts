export type CategoryKey = "allopathic" | "ayurvedic" | "herbal" | "homeopathic" | "unani" | "diagnostic";

export const categories: Array<{ key: CategoryKey; label: string; color: string; about: string; use: string }> = [
  { key: "allopathic", label: "অ্যালোপ্যাথিক", color: "#1D5FBF", about: "আধুনিক চিকিৎসাবিজ্ঞানের ওষুধ।", use: "ব্র্যান্ডের জেনেরিক নাম, শক্তি, কোম্পানি ও খুচরা দাম মিলিয়ে দেখুন।" },
  { key: "ayurvedic", label: "আয়ুর্বেদিক", color: "#2E7D32", about: "আয়ুর্বেদ পদ্ধতির ভেষজ ও প্রাকৃতিক উপাদানভিত্তিক ওষুধ।", use: "কোন কোম্পানির কোন প্রস্তুতি কোন ফর্মে আছে তা দেখুন।" },
  { key: "herbal", label: "হার্বাল", color: "#5B7F12", about: "উদ্ভিদ উপাদান থেকে তৈরি ওষুধ।", use: "উপাদান, শক্তি ও প্রস্তুতকারক যাচাই করুন।" },
  { key: "homeopathic", label: "হোমিও ও বায়োকেমিক", color: "#7A4BB3", about: "হোমিওপ্যাথিক ও বায়োকেমিক পদ্ধতির প্রস্তুতি।", use: "নাম, পটেন্সি ও প্রস্তুতকারক খুঁজে নিন।" },
  { key: "unani", label: "ইউনানি", color: "#A4611B", about: "ইউনানি চিকিৎসা পদ্ধতির প্রস্তুতি।", use: "ব্র্যান্ড, উপাদান ও কোম্পানি দেখুন।" },
  { key: "diagnostic", label: "ডায়াগনস্টিক টেস্ট", color: "#B4233C", about: "পরীক্ষা-নিরীক্ষার তালিকা।", use: "নমুনার ধরন, খালি পেট লাগবে কিনা ও আনুমানিক খরচ আগে জেনে নিন।" },
];

export const categoryOf = (key: string | null) => categories.find((c) => c.key === key) ?? categories[0];
