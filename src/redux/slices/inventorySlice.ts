import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  unitPrice: number;
  lowStockThreshold: number;
  updatedAt: string;
}

export interface InventoryState {
  items: InventoryItem[];
}

const initialState: InventoryState = { items: [] };

export const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {
    addInventoryItem: (state, action: PayloadAction<InventoryItem>) => {
      state.items.unshift(action.payload);
    },
    updateInventoryItem: (
      state,
      action: PayloadAction<{ id: string; changes: Partial<InventoryItem> }>,
    ) => {
      const item = state.items.find((entry) => entry.id === action.payload.id);
      if (item) Object.assign(item, action.payload.changes);
    },
    removeInventoryItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    recordSale: (
      state,
      action: PayloadAction<{ medicineName: string; quantity: number }>,
    ) => {
      const targetName = action.payload.medicineName.trim().toLowerCase();
      const item = state.items.find(
        (entry) => entry.name.trim().toLowerCase() === targetName,
      );
      if (item) {
        item.stock = Math.max(0, item.stock - action.payload.quantity);
        item.updatedAt = new Date().toISOString();
      }
    },
  },
});

export const {
  addInventoryItem,
  updateInventoryItem,
  removeInventoryItem,
  recordSale,
} = inventorySlice.actions;
export default inventorySlice.reducer;
