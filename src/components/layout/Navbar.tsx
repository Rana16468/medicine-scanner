"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, Drawer } from "antd";
import { Menu, ShieldPlus } from "lucide-react";

const links = [
  { href: "/", label: "হোম" },
  { href: "/medicines", label: "ওষুধ ও টেস্ট" },
  { href: "/scan", label: "ওষুধ স্ক্যান" },
];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <>
      {links.map((l) => (
        <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
          className={path === l.href ? "active" : ""} aria-current={path === l.href ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
      <Link href="/prescription" onClick={() => setOpen(false)}>
        <Button type="primary">ডাক্তার পোর্টাল</Button>
      </Link>
    </>
  );
  return (
    <header className="navbar">
      <div className="wrap navbar-inner">
        <Link href="/" className="brand"><ShieldPlus size={24} /> RogeAchi</Link>
        <nav className="nav-desktop">{nav}</nav>
        <Button className="nav-toggle" type="text" aria-label="মেনু খুলুন" icon={<Menu />} onClick={() => setOpen(true)} />
        <Drawer open={open} onClose={() => setOpen(false)} width={260}>
          <nav className="nav-drawer">{nav}</nav>
        </Drawer>
      </div>
    </header>
  );
}
