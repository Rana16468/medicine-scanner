import type {
  CreatePrescriptionPayload,
  PrescriptionDetails,
} from "@/redux/features/prescriptionApi";
import type { PrescriptionState } from "@/redux/slices/prescriptionSlice";
import type { DoctorProfile } from "@/components/prescription/PrescriptionPreview";

/** One shape for the sheet, whether it comes from the draft or from the API. */
export interface SheetData {
  id: number | null;
  publicToken: string | null;
  createdAt: string;
  doctor: { name: string; degrees: string; specialty: string; regNo: string; hospital: string; address: string; phone: string; hours: string };
  patient: { name: string; age: string; gender: string; phone: string; date: string };
  medicines: Array<{ name: string; frequency: string; meal: string; duration: string }>;
  tests: string[];
  notes: string;
}

export const toPrescriptionPayload = (
  prescription: PrescriptionState,
): CreatePrescriptionPayload => {
  const payload: CreatePrescriptionPayload = {
    prescription: {
      pName: prescription.patient.name.trim(),
      pAge: Number(prescription.patient.age),
      phone: prescription.patient.phone.trim(),
      clinicalnotes: prescription.notes.trim() || undefined,
    },
    allopathic: [],
    ayurvedic: [],
    homeo: [],
    unani: [],
    herbal: [],
    tests: [],
    rxUnmatchedMedicines: [],
    rxUnmatchedTests: [],
  };

  prescription.medicines.forEach((medicine) => {
    const item = {
      medicineId: Number(medicine.sourceId),
      frequency: medicine.schedule,
      mealTiming: medicine.instructions,
      duration: medicine.duration,
    };
    const unmatched = {
      medicineName: medicine.name.trim(),
      frequency: medicine.schedule,
      mealTiming: medicine.instructions,
      duration: medicine.duration,
    };
    if (!Number.isInteger(item.medicineId) || item.medicineId <= 0) {
      payload.rxUnmatchedMedicines.push(unmatched);
    } else if (medicine.sourceCategory === "allopathic") {
      payload.allopathic.push(item);
    } else if (medicine.sourceCategory === "ayurvedic") {
      payload.ayurvedic.push(item);
    } else if (medicine.sourceCategory === "homeopathic") {
      payload.homeo.push(item);
    } else if (medicine.sourceCategory === "unani") {
      payload.unani.push(item);
    } else if (medicine.sourceCategory === "herbal") {
      payload.herbal.push(item);
    } else {
      payload.rxUnmatchedMedicines.push(unmatched);
    }
  });

  prescription.diagnosticTests.forEach((test) => {
    const testId = Number(test.sourceId);
    if (Number.isInteger(testId) && testId > 0) {
      payload.tests.push({ testId });
    } else {
      payload.rxUnmatchedTests.push({ testName: test.name.trim() });
    }
  });
  return payload;
};

export const fromDraft = (
  rx: PrescriptionState,
  profile: DoctorProfile,
  id: number | null,
  publicToken: string | null = null,
  createdAt = "",
): SheetData => ({
  id,
  publicToken,
  createdAt,
  doctor: { ...rx.doctor, degrees: profile.degrees, specialty: profile.specialty, regNo: profile.regNo, hospital: profile.hospital, hours: profile.hours },
  patient: { name: rx.patient.name, age: rx.patient.age, gender: rx.patient.gender, phone: rx.patient.phone, date: rx.patient.visitDate },
  medicines: rx.medicines.map((m) => ({
    name: [m.name, m.strength].filter(Boolean).join(" "),
    frequency: m.schedule || "1+1+1",
    meal: m.instructions,
    duration: m.duration,
  })),
  tests: rx.diagnosticTests.map((t) => t.name),
  notes: rx.notes,
});

type ApiMedicine = {
  frequency?: string | null;
  mealTiming?: string | null;
  duration?: string | null;
  medicineName?: string;
  medicine?: { brandName?: string | null; genericName?: string | null; genericNameAndStrength?: string | null; strength?: string | null };
};

export const fromApi = (rx: PrescriptionDetails & { pSex?: string }): SheetData => {
  const info = rx.user?.doctorInfo;
  const medicines = [
    ...(rx.allopathic ?? []), ...(rx.ayurvedic ?? []), ...(rx.homeo ?? []),
    ...(rx.unani ?? []), ...(rx.herbal ?? []), ...(rx.rxUnmatchedMedicines ?? []),
  ] as ApiMedicine[];
  return {
    id: rx.id,
    publicToken: rx.publicToken || null,
    createdAt: rx.createdAt || "",
    doctor: {
      name: rx.user?.name ?? "", degrees: info?.degrees ?? "", specialty: info?.specialty ?? "",
      regNo: info?.bmdcRegNo ?? "", hospital: info?.hospitalName ?? "", address: info?.cAddress ?? "",
      phone: info?.cPhoneNumber ?? "", hours: "",
    },
    patient: {
      name: rx.pName, age: String(rx.pAge ?? ""), gender: rx.pSex ?? "", phone: rx.phone ?? "",
      date: rx.createdAt ?? "",
    },
    medicines: medicines.map((m) => ({
      name: [m.medicine?.brandName || m.medicine?.genericName || m.medicine?.genericNameAndStrength || m.medicineName || "ওষুধের নাম পাওয়া যায়নি", m.medicine?.strength].filter(Boolean).join(" "),
      frequency: m.frequency ?? "",
      meal: m.mealTiming ?? "",
      duration: m.duration ?? "",
    })),
    tests: [...(rx.tests ?? []).map((t) => t.test?.nameEn), ...(rx.rxUnmatchedTests ?? []).map((t) => t.testName)].filter(Boolean) as string[],
    notes: rx.clinicalnotes ?? "",
  };
};

export const isPublicToken = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

export const prescriptionUrl = (publicToken: string) => {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${appUrl.replace(/\/+$/, "")}/prescription/${encodeURIComponent(publicToken)}`;
};

export const publicTokenFromQr = (text: string): string | null => {
  const match = text
    .trim()
    .match(/\/prescription\/([0-9a-f-]{36})(?:[/?#]|$)/i);
  return match && isPublicToken(match[1]) ? match[1] : null;
};

/** Reads only the numeric id out of a scanned code, so a foreign QR can never redirect the app. */
export const idFromQr = (text: string): number | null => {
  const match = text.trim().match(/\/prescription\/(\d+)\/?(?:[?#].*)?$/);
  return match ? Number(match[1]) : null;
};
