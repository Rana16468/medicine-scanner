"use client";

import { nanoid } from "@reduxjs/toolkit";
import { useState, type FormEvent } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { recordSale } from "@/redux/slices/inventorySlice";
import {
  addInvoice,
  removeInvoice,
  type Invoice,
  type InvoiceItem,
} from "@/redux/slices/invoiceSlice";
import { useConfirmDelete } from "@/components/ui";

interface Props {
  invoices: Invoice[];
}

const formatBDT = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

export default function InvoicePanel({ invoices }: Props) {
  const dispatch = useAppDispatch();
  const confirmDelete = useConfirmDelete();
  const [medicineName, setMedicineName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("0");
  const [draftItems, setDraftItems] = useState<InvoiceItem[]>([]);
  const [error, setError] = useState("");

  const draftTotal = draftItems.reduce(
    (total, item) => total + item.lineTotal,
    0,
  );

  const addLine = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedQuantity = Number(quantity);
    const parsedPrice = Number(unitPrice);
    if (!medicineName.trim()) {
      setError("Medicine name is required.");
      return;
    }
    if (
      !Number.isFinite(parsedQuantity) ||
      parsedQuantity <= 0 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      setError("Quantity and unit price must be valid.");
      return;
    }
    const nextItem: InvoiceItem = {
      id: nanoid(8),
      medicineName: medicineName.trim(),
      quantity: parsedQuantity,
      unitPrice: parsedPrice,
      lineTotal: parsedQuantity * parsedPrice,
    };
    setDraftItems((items) => [...items, nextItem]);
    setMedicineName("");
    setQuantity("1");
    setUnitPrice("0");
    setError("");
  };

  const createInvoice = () => {
    if (draftItems.length === 0) {
      setError("Add at least one medicine to create an invoice.");
      return;
    }
    const createdAt = new Date().toISOString();
    dispatch(
      addInvoice({
        id: nanoid(10),
        number: `INV-${nanoid(6).toUpperCase()}`,
        createdAt,
        items: draftItems,
        total: draftTotal,
      }),
    );
    draftItems.forEach((item) =>
      dispatch(
        recordSale({
          medicineName: item.medicineName,
          quantity: item.quantity,
        }),
      ),
    );
    setDraftItems([]);
    setError("");
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Create a daily invoice</h2>
        </div>
        <span className="count-badge">{invoices.length} invoices</span>
      </div>

      <form className="invoice-form" onSubmit={addLine}>
        <label>
          Medicine
          <input
            value={medicineName}
            onChange={(event) => setMedicineName(event.target.value)}
          />
        </label>
        <label>
          Quantity
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </label>
        <label>
          Unit price
          <input
            type="number"
            min="0"
            value={unitPrice}
            onChange={(event) => setUnitPrice(event.target.value)}
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Add item
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}

      <div className="invoice-draft">
        {draftItems.length === 0 ? (
          <div className="empty-state compact-empty">
            <strong>No items added</strong>
            <span>Add medicines to calculate the invoice total.</span>
          </div>
        ) : (
          draftItems.map((item) => (
            <article key={item.id}>
              <div>
                <strong>{item.medicineName}</strong>
                <span>
                  {item.quantity} × {formatBDT(item.unitPrice)}
                </span>
              </div>
              <strong>{formatBDT(item.lineTotal)}</strong>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() =>
                  confirmDelete({
                    name: item.medicineName,
                    onConfirm: () => setDraftItems((items) => items.filter((entry) => entry.id !== item.id)),
                  })
                }
              >
                Remove
              </button>
            </article>
          ))
        )}
      </div>
      <div className="invoice-total">
        <span>Invoice total</span>
        <strong>{formatBDT(draftTotal)}</strong>
        <button
          type="button"
          className="btn btn-primary"
          disabled={draftItems.length === 0}
          onClick={createInvoice}
        >
          Create invoice
        </button>
      </div>

      <div className="sales-history">
        <h3>Sales history</h3>
        {invoices.length === 0 ? (
          <div className="empty-state compact-empty">
            <strong>No invoices yet</strong>
            <span>Created invoices will appear here.</span>
          </div>
        ) : (
          invoices.slice(0, 8).map((invoice) => (
            <article key={invoice.id}>
              <div>
                <strong>{invoice.number}</strong>
                <span>
                  {new Date(invoice.createdAt).toLocaleString("en-BD", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>
              <strong>{formatBDT(invoice.total)}</strong>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => confirmDelete({ name: invoice.number, onConfirm: () => dispatch(removeInvoice(invoice.id)) })}
              >
                Delete
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
