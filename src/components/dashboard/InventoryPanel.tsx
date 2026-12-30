"use client";

import { nanoid } from "@reduxjs/toolkit";
import { useState, type FormEvent } from "react";
import { useAppDispatch } from "@/redux/hooks";
import {
  addInventoryItem,
  removeInventoryItem,
  updateInventoryItem,
  type InventoryItem,
} from "@/redux/slices/inventorySlice";
import { useConfirmDelete } from "@/components/ui";

interface Props {
  items: InventoryItem[];
}

export default function InventoryPanel({ items }: Props) {
  const dispatch = useAppDispatch();
  const confirmDelete = useConfirmDelete();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("0");
  const [unitPrice, setUnitPrice] = useState("0");
  const [lowStockThreshold, setLowStockThreshold] = useState("10");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    const parsedStock = Number(stock);
    const parsedPrice = Number(unitPrice);
    const parsedThreshold = Number(lowStockThreshold);

    if (!normalizedName || !category.trim()) {
      setError("Medicine name and category are required.");
      return;
    }
    if (
      !Number.isFinite(parsedStock) ||
      parsedStock < 0 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isFinite(parsedThreshold) ||
      parsedThreshold < 0
    ) {
      setError("Stock, price and alert level must be valid non-negative numbers.");
      return;
    }
    if (
      items.some(
        (item) => item.name.trim().toLowerCase() === normalizedName.toLowerCase(),
      )
    ) {
      setError("This medicine already exists in inventory.");
      return;
    }

    dispatch(
      addInventoryItem({
        id: nanoid(10),
        name: normalizedName,
        category: category.trim(),
        stock: parsedStock,
        unitPrice: parsedPrice,
        lowStockThreshold: parsedThreshold,
        updatedAt: new Date().toISOString(),
      }),
    );
    setName("");
    setCategory("");
    setStock("0");
    setUnitPrice("0");
    setLowStockThreshold("10");
    setError("");
  };

  const lowStock = items.filter(
    (item) => item.stock > 0 && item.stock <= item.lowStockThreshold,
  );
  const outOfStock = items.filter((item) => item.stock === 0);

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Stock overview</h2>
        </div>
        <span className="count-badge">{items.length} medicines</span>
      </div>

      <form className="compact-form" onSubmit={handleSubmit}>
        <label>
          Medicine name
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          Category
          <input
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
        </label>
        <label>
          Stock
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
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
        <label>
          Low-stock alert
          <input
            type="number"
            min="0"
            value={lowStockThreshold}
            onChange={(event) => setLowStockThreshold(event.target.value)}
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Add medicine
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}

      <div className="alert-row">
        <span className="alert-chip warning">{lowStock.length} low-stock</span>
        <span className="alert-chip danger">{outOfStock.length} out-of-stock</span>
      </div>

      <div className="inventory-list">
        {items.length === 0 ? (
          <div className="empty-state">
            <strong>No inventory records yet</strong>
            <span>Add the first medicine to start tracking stock.</span>
          </div>
        ) : (
          items.map((item) => (
            <article className="inventory-row" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.category}</span>
              </div>
              <label>
                Stock
                <input
                  type="number"
                  min="0"
                  value={item.stock}
                  onChange={(event) =>
                    dispatch(
                      updateInventoryItem({
                        id: item.id,
                        changes: {
                          stock: Math.max(0, Number(event.target.value) || 0),
                          updatedAt: new Date().toISOString(),
                        },
                      }),
                    )
                  }
                />
              </label>
              <label>
                Price
                <input
                  type="number"
                  min="0"
                  value={item.unitPrice}
                  onChange={(event) =>
                    dispatch(
                      updateInventoryItem({
                        id: item.id,
                        changes: {
                          unitPrice: Math.max(0, Number(event.target.value) || 0),
                          updatedAt: new Date().toISOString(),
                        },
                      }),
                    )
                  }
                />
              </label>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => confirmDelete({ name: item.name, onConfirm: () => dispatch(removeInventoryItem(item.id)) })}
              >
                Remove
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
