"use client";
import { useEffect } from "react";

/** Copies each column title onto its cells, so CSS can show tables as cards on phones. */
export default function TableCards() {
  useEffect(() => {
    let frame = 0;
    const label = () => {
      frame = 0;
      document.querySelectorAll(".ant-table-wrapper").forEach((table) => {
        const titles = Array.from(table.querySelectorAll(".ant-table-thead tr:last-child > th"), (th) => th.textContent?.trim() ?? "");
        table.querySelectorAll(".ant-table-tbody > tr.ant-table-row").forEach((row) => {
          Array.from(row.children).forEach((cell, i) => {
            if (cell.getAttribute("data-label") !== (titles[i] ?? "")) cell.setAttribute("data-label", titles[i] ?? "");
          });
        });
      });
    };
    const observer = new MutationObserver(() => { frame ||= requestAnimationFrame(label); });
    observer.observe(document.body, { childList: true, subtree: true });
    label();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return null;
}
