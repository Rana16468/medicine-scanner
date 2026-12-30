import type { AuthState } from "./slices/authSlice";
import type { InventoryState } from "./slices/inventorySlice";
import type { InvoiceState } from "./slices/invoiceSlice";
import type { UserState } from "./slices/userSlice";
import {
  createEmptyPrescriptionState,
  type PrescriptionState,
} from "./slices/prescriptionSlice";

export const STORAGE_KEY = "RogeAchi-platform-state";

export interface PersistedState {
  auth: AuthState;
  user: UserState;
  inventory: InventoryState;
  invoices: InvoiceState;
  prescription: PrescriptionState;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isAuthState = (value: unknown): value is AuthState =>
  isRecord(value) &&
  (typeof value.token === "string" || value.token === null) &&
  typeof value.isAuthenticated === "boolean" &&
  ["idle", "loading", "authenticated", "unauthenticated"].includes(
    String(value.status),
  ) &&
  (typeof value.error === "string" || value.error === null);

const isUserState = (value: unknown): value is UserState =>
  isRecord(value) &&
  (value.profile === null || isRecord(value.profile)) &&
  ["idle", "loading", "succeeded", "failed"].includes(String(value.status)) &&
  (typeof value.error === "string" || value.error === null);

const isInventoryState = (value: unknown): value is InventoryState =>
  isRecord(value) &&
  Array.isArray(value.items) &&
  value.items.every(
    (item) =>
      isRecord(item) &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.category === "string" &&
      typeof item.stock === "number" &&
      typeof item.unitPrice === "number" &&
      typeof item.lowStockThreshold === "number" &&
      typeof item.updatedAt === "string",
  );

const isInvoiceState = (value: unknown): value is InvoiceState =>
  isRecord(value) &&
  Array.isArray(value.items) &&
  value.items.every(
    (invoice) =>
      isRecord(invoice) &&
      typeof invoice.id === "string" &&
      typeof invoice.number === "string" &&
      typeof invoice.createdAt === "string" &&
      typeof invoice.total === "number" &&
      Array.isArray(invoice.items) &&
      invoice.items.every(
        (item) =>
          isRecord(item) &&
          typeof item.id === "string" &&
          typeof item.medicineName === "string" &&
          typeof item.quantity === "number" &&
          typeof item.unitPrice === "number" &&
          typeof item.lineTotal === "number",
      ),
  );

const isPrescriptionState = (value: unknown): value is PrescriptionState =>
  isRecord(value) &&
  isRecord(value.patient) &&
  isRecord(value.doctor) &&
  Array.isArray(value.medicines) &&
  Array.isArray(value.diagnosticTests) &&
  typeof value.notes === "string" &&
  typeof value.createdAt === "string";

export const loadPersistedState = (): PersistedState | undefined => {
  if (typeof window === "undefined") return undefined;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    if (
      !isRecord(parsed) ||
      !isAuthState(parsed.auth) ||
      !isUserState(parsed.user) ||
      !isInventoryState(parsed.inventory) ||
      !isInvoiceState(parsed.invoices)
    ) {
      throw new Error("Saved platform state has an invalid shape.");
    }
    return {
      auth: parsed.auth,
      user: parsed.user,
      inventory: parsed.inventory,
      invoices: parsed.invoices,
      prescription: isPrescriptionState(parsed.prescription)
        ? parsed.prescription
        : createEmptyPrescriptionState(),
    };
  } catch (error) {
    console.error("RogeAchi_PERSISTED_STATE_LOAD_FAILED", error);
    return undefined;
  }
};

export const persistState = (state: object): void => {
  if (typeof window === "undefined") return;

  try {
    const values = state as Record<string, unknown>;
    const persisted: PersistedState = {
      auth: values.auth as AuthState,
      user: values.user as UserState,
      inventory: values.inventory as InventoryState,
      invoices: values.invoices as InvoiceState,
      prescription: values.prescription as PrescriptionState,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch (error) {
    console.error("RogeAchi_PERSISTED_STATE_SAVE_FAILED", error);
  }
};
