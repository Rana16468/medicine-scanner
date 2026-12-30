import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

export type MedicineSystem =
  | "allopathic"
  | "homeopathic"
  | "ayurvedic"
  | "herbal"
  | "biochemic"
  | "unani";

export interface PatientDetails {
  name: string;
  age: string;
  gender: string;
  phone: string;
  visitDate: string;
}

export interface DoctorDetails {
  name: string;
  phone: string;
  address: string;
}

export interface PrescriptionMedicine {
  id: string;
  sourceId: string;
  sourceCategory: MedicineSystem;
  isManual?: boolean;
  name: string;
  genericName: string;
  strength: string;
  potency: string;
  dosageForm: string;
  manufacturer: string;
  schedule: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: string;
  route: string;
  instructions: string;
}

export interface PrescriptionDiagnosticTest {
  id: string;
  sourceId: string;
  name: string;
  category: string;
  instructions: string;
}

export interface PrescriptionState {
  patient: PatientDetails;
  doctor: DoctorDetails;
  medicines: PrescriptionMedicine[];
  diagnosticTests: PrescriptionDiagnosticTest[];
  notes: string;
  createdAt: string;
}

export const createEmptyPrescriptionState = (): PrescriptionState => ({
  patient: {
    name: "",
    age: "",
    gender: "",
    phone: "",
    visitDate: new Date().toISOString().slice(0, 10),
  },
  doctor: {
    name: "",
    phone: "",
    address: "",
  },
  medicines: [],
  diagnosticTests: [],
  notes: "",
  createdAt: "",
});

const initialState = createEmptyPrescriptionState();

export const prescriptionSlice = createSlice({
  name: "prescription",
  initialState,
  reducers: {
    setPatientField: (
      state,
      action: PayloadAction<{ field: keyof PatientDetails; value: string }>,
    ) => {
      state.patient[action.payload.field] = action.payload.value;
    },
    setDoctorField: (
      state,
      action: PayloadAction<{ field: keyof DoctorDetails; value: string }>,
    ) => {
      state.doctor[action.payload.field] = action.payload.value;
    },
    addMedicine: (
      state,
      action: PayloadAction<Omit<PrescriptionMedicine, "id">>,
    ) => {
      state.medicines.push({ ...action.payload, id: nanoid(10) });
      if (!state.createdAt) state.createdAt = new Date().toISOString();
    },
    updateMedicine: (
      state,
      action: PayloadAction<{
        id: string;
        changes: Partial<Omit<PrescriptionMedicine, "id">>;
      }>,
    ) => {
      const item = state.medicines.find(
        (medicine) => medicine.id === action.payload.id,
      );
      if (item) Object.assign(item, action.payload.changes);
    },
    removeMedicine: (state, action: PayloadAction<string>) => {
      state.medicines = state.medicines.filter(
        (medicine) => medicine.id !== action.payload,
      );
    },
    reorderMedicine: (
      state,
      action: PayloadAction<{ from: number; to: number }>,
    ) => {
      const { from, to } = action.payload;
      if (
        from < 0 ||
        to < 0 ||
        from >= state.medicines.length ||
        to >= state.medicines.length
      ) {
        return;
      }
      const [item] = state.medicines.splice(from, 1);
      state.medicines.splice(to, 0, item);
    },
    addDiagnosticTest: (
      state,
      action: PayloadAction<Omit<PrescriptionDiagnosticTest, "id">>,
    ) => {
      state.diagnosticTests.push({ ...action.payload, id: nanoid(10) });
      if (!state.createdAt) state.createdAt = new Date().toISOString();
    },
    updateDiagnosticTest: (
      state,
      action: PayloadAction<{
        id: string;
        changes: Partial<Omit<PrescriptionDiagnosticTest, "id">>;
      }>,
    ) => {
      const item = state.diagnosticTests.find(
        (test) => test.id === action.payload.id,
      );
      if (item) Object.assign(item, action.payload.changes);
    },
    removeDiagnosticTest: (state, action: PayloadAction<string>) => {
      state.diagnosticTests = state.diagnosticTests.filter(
        (test) => test.id !== action.payload,
      );
    },
    setNotes: (state, action: PayloadAction<string>) => {
      state.notes = action.payload;
    },
    replacePrescription: (
      _state,
      action: PayloadAction<PrescriptionState>,
    ) => action.payload,
    clearPrescription: () => createEmptyPrescriptionState(),
  },
});

export const {
  setPatientField,
  setDoctorField,
  addMedicine,
  updateMedicine,
  removeMedicine,
  reorderMedicine,
  addDiagnosticTest,
  updateDiagnosticTest,
  removeDiagnosticTest,
  setNotes,
  replacePrescription,
  clearPrescription,
} = prescriptionSlice.actions;

export default prescriptionSlice.reducer;
