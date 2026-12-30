import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface InvoiceItem {
  id: string;
  medicineName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Invoice {
  id: string;
  number: string;
  createdAt: string;
  items: InvoiceItem[];
  total: number;
}

export interface InvoiceState {
  items: Invoice[];
}

const initialState: InvoiceState = { items: [] };

export const invoiceSlice = createSlice({
  name: "invoices",
  initialState,
  reducers: {
    addInvoice: (state, action: PayloadAction<Invoice>) => {
      state.items.unshift(action.payload);
    },
    removeInvoice: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((invoice) => invoice.id !== action.payload);
    },
  },
});

export const { addInvoice, removeInvoice } = invoiceSlice.actions;
export default invoiceSlice.reducer;
