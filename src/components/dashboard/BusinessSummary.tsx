"use client";

import type { InventoryItem } from "@/redux/slices/inventorySlice";
import type { Invoice } from "@/redux/slices/invoiceSlice";

interface Props {
  invoices: Invoice[];
  inventory: InventoryItem[];
}

const formatBDT = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

export default function BusinessSummary({ invoices, inventory }: Props) {
  const grossSales = invoices.reduce((total, invoice) => total + invoice.total, 0);
  const averageInvoice = invoices.length ? grossSales / invoices.length : 0;
  const inventoryValue = inventory.reduce(
    (total, item) => total + item.stock * item.unitPrice,
    0,
  );
  const stockUnits = inventory.reduce((total, item) => total + item.stock, 0);

  const performance = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = dateKey(date);
    const amount = invoices
      .filter((invoice) => invoice.createdAt.slice(0, 10) === key)
      .reduce((total, invoice) => total + invoice.total, 0);
    return {
      key,
      label: date.toLocaleDateString("en-BD", { weekday: "short" }),
      amount,
    };
  });
  const maxAmount = Math.max(...performance.map((day) => day.amount), 1);

  return (
    <section className="panel business-summary">
      <div className="panel-heading">
        <div>
          <h2>Weekly performance</h2>
        </div>
      </div>
      <div className="summary-grid">
        <article>
          <span>Gross sales</span>
          <strong>{formatBDT(grossSales)}</strong>
        </article>
        <article>
          <span>Average invoice</span>
          <strong>{formatBDT(averageInvoice)}</strong>
        </article>
        <article>
          <span>Inventory value</span>
          <strong>{formatBDT(inventoryValue)}</strong>
        </article>
        <article>
          <span>Stock units</span>
          <strong>{stockUnits.toLocaleString("en-BD")}</strong>
        </article>
      </div>
      <div className="performance-chart" aria-label="Seven-day sales performance">
        {performance.map((day) => (
          <div className="performance-day" key={day.key}>
            <span>{day.label}</span>
            <div className="performance-track">
              <div
                className="performance-bar"
                style={{ height: `${Math.max(8, (day.amount / maxAmount) * 100)}%` }}
                title={formatBDT(day.amount)}
              />
            </div>
            <small>{formatBDT(day.amount)}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
