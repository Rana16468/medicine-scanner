"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import TableCards from "./TableCards";

export default function AppLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const bare = path.startsWith("/admin") || path.startsWith("/prescription");
  return (
    <>
      {!bare && <Navbar />}
      {children}
      {!bare && <Footer />}
      <TableCards />
    </>
  );
}
