import Link from "next/link";
import { ShieldPlus } from "lucide-react";
import { categories } from "@/components/catalog/config";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Link href="/" className="footer-brand"><ShieldPlus size={22} /> RogeAchi</Link>
          <p>ওষুধের তথ্য খোঁজা, স্ক্যান করা আর প্রেসক্রিপশন লেখা, এক জায়গায়।</p>
        </div>
        <nav aria-label="ওষুধের ধরন">
          <h2>ক্যাটালগ</h2>
          {categories.map((c) => <Link key={c.key} href={`/medicines?type=${c.key}`}>{c.label}</Link>)}
        </nav>
        <nav aria-label="সেবা">
          <h2>সেবা</h2>
          <Link href="/scan">ক্যামেরা দিয়ে খুঁজুন</Link>
          <Link href="/prescription">ডাক্তার পোর্টাল</Link>
        </nav>
      </div>
      <p className="wrap footer-note">© {new Date().getFullYear()} RogeAchi। ওষুধ সেবনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।</p>
    </footer>
  );
}
