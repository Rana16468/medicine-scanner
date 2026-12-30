import Link from "next/link";

export default function NotFound() {
  return (
    <main className="auth">
      <section className="auth-card">
        <h1>পেজটি পাওয়া যায়নি</h1>
        <p>ঠিকানাটি ভুল অথবা পেজটি সরানো হয়েছে।</p>
        <Link href="/">হোমে ফিরে যান</Link>
      </section>
    </main>
  );
}
