"use client";

import { useEffect, useState } from "react";
import { Loader } from "@/components/ui";
import { useAppSelector } from "@/redux/hooks";
import BusinessSummary from "./BusinessSummary";
import InventoryPanel from "./InventoryPanel";
import InvoicePanel from "./InvoicePanel";

const formatBDT = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const inventory = useAppSelector((state) => state.inventory.items);
  const invoices = useAppSelector((state) => state.invoices.items);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayInvoices = invoices.filter(
    (invoice) => invoice.createdAt.slice(0, 10) === todayKey,
  );
  const todayRevenue = todayInvoices.reduce(
    (total, invoice) => total + invoice.total,
    0,
  );
  const todayUnits = todayInvoices.reduce(
    (total, invoice) =>
      total +
      invoice.items.reduce((sum, item) => sum + item.quantity, 0),
    0,
  );
  const lowStock = inventory.filter(
    (item) => item.stock > 0 && item.stock <= item.lowStockThreshold,
  ).length;
  const outOfStock = inventory.filter((item) => item.stock === 0).length;

  if (!mounted) return <Loader full />;

  return (
    <div className="dashboard wrap section">
      <section className="dashboard-title">
        <div>
          <h1>Daily business overview</h1>
          <p>
            Track sales, inventory and invoices in a compact local workspace.
          </p>
        </div>
        <span className="date-chip">
          {new Date().toLocaleDateString("en-BD", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>
      </section>

      <section className="metric-grid" aria-label="Daily sales overview">
        <article>
          <span>Today&apos;s sales</span>
          <strong>{todayUnits.toLocaleString("en-BD")}</strong>
          <small>Medicines sold</small>
        </article>
        <article>
          <span>Daily revenue</span>
          <strong>{formatBDT(todayRevenue)}</strong>
          <small>From today&apos;s invoices</small>
        </article>
        <article>
          <span>Total invoices</span>
          <strong>{todayInvoices.length.toLocaleString("en-BD")}</strong>
          <small>Generated today</small>
        </article>
        <article>
          <span>Stock alerts</span>
          <strong>{lowStock + outOfStock}</strong>
          <small>{lowStock} low, {outOfStock} out</small>
        </article>
      </section>

      <BusinessSummary invoices={invoices} inventory={inventory} />

      <div className="dashboard-grid">
        <InventoryPanel items={inventory} />
        <InvoicePanel invoices={invoices} />
      </div>
    </div>
  );
}
