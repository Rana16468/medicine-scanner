"use client";

import { useEffect, useRef, useState } from "react";
import { App, Modal } from "antd";
import {
  useGetPrescriptionByIdQuery,
  useUpdatePrescriptionMutation,
  type PrescriptionDetails,
  type PrescriptionSummary,
} from "@/redux/features/prescriptionApi";
import type { CatalogRecord } from "@/redux/features/catalogApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  addDiagnosticTest,
  addMedicine,
  replacePrescription,
  type MedicineSystem,
  type PrescriptionState,
} from "@/redux/slices/prescriptionSlice";
import { recordName } from "@/components/catalog/useCatalog";
import type { CategoryKey } from "@/components/catalog/config";
import { getApiErrorMessage } from "@/redux/api/error";
import { toPrescriptionPayload } from "@/lib/rx";
import { ErrorState, Loader } from "@/components/ui";
import SearchPanel from "./SearchPanel";
import PrescriptionPanel from "./PrescriptionPanel";

const localId = (prefix: string, sourceId: string, index: number) =>
  `${prefix}-${sourceId}-${index}`;

const toEditablePrescription = (
  data: PrescriptionDetails,
): PrescriptionState => {
  const medicine = (
    sourceCategory: MedicineSystem,
    source: {
      id: number;
      medicineId: number;
      frequency: string | null;
      mealTiming: string | null;
      duration: string | null;
      medicine: { genericName?: string | null; genericNameAndStrength?: string | null };
    },
    index: number,
  ) => ({
    id: localId(sourceCategory, String(source.medicineId), index),
    sourceId: String(source.medicineId),
    sourceCategory,
    name:
      source.medicine.genericName ||
      source.medicine.genericNameAndStrength ||
      "ওষুধের নাম পাওয়া যায়নি",
    genericName: "",
    strength: "",
    potency: "",
    dosageForm: "",
    manufacturer: "",
    schedule: source.frequency || "1+1+1",
    dosage: "",
    frequency: "",
    duration: source.duration || "",
    quantity: "",
    route: "",
    instructions: source.mealTiming || "",
  });

  return {
    patient: {
      name: data.pName,
      age: String(data.pAge),
      gender: "",
      phone: data.phone,
      visitDate: data.createdAt.slice(0, 10),
    },
    doctor: {
      name: data.user?.name || "",
      phone: data.user?.doctorInfo?.cPhoneNumber || "",
      address: data.user?.doctorInfo?.cAddress || "",
    },
    medicines: [
      ...(data.allopathic ?? []).map((item, index) =>
        medicine("allopathic", item, index),
      ),
      ...(data.ayurvedic ?? []).map((item, index) =>
        medicine("ayurvedic", item, index),
      ),
      ...(data.homeo ?? []).map((item, index) =>
        medicine("homeopathic", item, index),
      ),
      ...(data.unani ?? []).map((item, index) =>
        medicine("unani", item, index),
      ),
      ...(data.herbal ?? []).map((item, index) =>
        medicine("herbal", item, index),
      ),
      ...(data.rxUnmatchedMedicines ?? []).map((item, index) => ({
        id: localId("manual", String(item.id), index),
        sourceId: "manual",
        sourceCategory: "allopathic" as const,
        isManual: true,
        name: item.medicineName,
        genericName: "",
        strength: "",
        potency: "",
        dosageForm: "",
        manufacturer: "",
        schedule: item.frequency || "1+1+1",
        dosage: "",
        frequency: "",
        duration: item.duration || "",
        quantity: "",
        route: "",
        instructions: item.mealTiming || "",
      })),
    ],
    diagnosticTests: [
      ...(data.tests ?? []).map((item, index) => ({
        id: localId("test", String(item.testId), index),
        sourceId: String(item.testId),
        name: item.test.nameEn,
        category: "diagnostic",
        instructions: "",
      })),
      ...(data.rxUnmatchedTests ?? []).map((item, index) => ({
        id: localId("test-manual", String(item.id), index),
        sourceId: "manual",
        name: item.testName,
        category: "diagnostic",
        instructions: "",
      })),
    ],
    notes: data.clinicalnotes || "",
    createdAt: data.createdAt,
  };
};

export default function PrescriptionEditModal({
  prescription,
  onClose,
}: {
  prescription: PrescriptionSummary | null;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const currentPrescription = useAppSelector((state) => state.prescription);
  const currentRef = useRef(currentPrescription);
  const previousRef = useRef<PrescriptionState | null>(null);
  const { message } = App.useApp();
  const [category, setCategory] = useState<CategoryKey>("allopathic");
  const [updatePrescription, updateState] =
    useUpdatePrescriptionMutation();
  const id = prescription?.id ?? null;
  const query = useGetPrescriptionByIdQuery(id ?? 0, {
    skip: id === null,
    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,
    refetchOnReconnect: false,
  });

  useEffect(() => {
    currentRef.current = currentPrescription;
  }, [currentPrescription]);

  useEffect(() => {
    if (id !== null && previousRef.current === null) {
      previousRef.current = currentRef.current;
    }
  }, [id]);

  useEffect(() => {
    if (query.currentData?.data && id !== null) {
      dispatch(
        replacePrescription(toEditablePrescription(query.currentData.data)),
      );
    }
  }, [dispatch, id, query.currentData?.data]);

  const close = () => {
    if (previousRef.current) {
      dispatch(replacePrescription(previousRef.current));
    }
    previousRef.current = null;
    onClose();
  };

  const addMed = (
    name: string,
    sourceId: string,
    isManual = false,
    strength = "",
  ) => {
    if (category === "diagnostic") return;
    dispatch(
      addMedicine({
        sourceId,
        sourceCategory: category as MedicineSystem,
        isManual,
        name,
        genericName: "",
        strength,
        potency: "",
        dosageForm: "",
        manufacturer: "",
        schedule: "1+1+1",
        dosage: "",
        frequency: "",
        duration: "",
        quantity: "",
        route: "",
        instructions: "",
      }),
    );
  };

  const addRecord = (record: CatalogRecord) => {
    const name = recordName(record);
    if (category === "diagnostic") {
      dispatch(
        addDiagnosticTest({
          sourceId: String(record.id),
          name,
          category: "diagnostic",
          instructions: "",
        }),
      );
      return;
    }
    addMed(name, String(record.id), false, record.strength ?? "");
  };

  const addManualMedicine = (name: string) => {
    if (category === "diagnostic") {
      const test = name.trim();
      if (!test) return "empty" as const;
      if (currentPrescription.diagnosticTests.some((t) => t.name.trim().toLowerCase() === test.toLowerCase())) return "duplicate" as const;
      dispatch(addDiagnosticTest({ sourceId: "manual", name: test, category: "diagnostic", instructions: "" }));
      return "added" as const;
    }
    const trimmed = name.trim();
    if (!trimmed) return "empty" as const;
    const duplicate = currentPrescription.medicines.some(
      (item) => item.name.trim().toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
    );
    if (duplicate) return "duplicate" as const;
    addMed(trimmed, "manual", true);
    return "added" as const;
  };

  const save = async () => {
    if (id === null) return;
    const age = Number(currentPrescription.patient.age);
    if (
      !currentPrescription.patient.name.trim() ||
      !Number.isInteger(age) ||
      age <= 0 ||
      !currentPrescription.patient.phone.trim()
    ) {
      message.warning("রোগীর নাম, বয়স ও ফোন নম্বর দিন।");
      return;
    }
    if (
      !currentPrescription.medicines.length &&
      !currentPrescription.diagnosticTests.length
    ) {
      message.warning("অন্তত একটি ওষুধ বা টেস্ট যোগ করুন।");
      return;
    }
    try {
      const payload = toPrescriptionPayload(currentPrescription);
      await updatePrescription({
        id,
        body: {
          ...payload,
          prescription: {
            ...payload.prescription,
            clinicalnotes: currentPrescription.notes.trim(),
          },
        },
      }).unwrap();
      message.success("প্রেসক্রিপশন আপডেট হয়েছে।");
      close();
    } catch (error) {
      message.error(getApiErrorMessage(error, "প্রেসক্রিপশন আপডেট করা যায়নি।"));
    }
  };

  return (
    <Modal
      open={prescription !== null}
      onCancel={close}
      footer={null}
      width={1180}
      centered
      destroyOnClose
      title={prescription ? `প্রেসক্রিপশন ${prescription.id} এডিট করুন` : ""}
    >
      {id !== null && query.isLoading ? <Loader label="প্রেসক্রিপশন আনা হচ্ছে…" /> : null}
      {id !== null && query.isError ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : null}
      {id !== null && query.isSuccess && query.currentData?.data ? (
        <div className="rx-layout" data-step="rx">
          <SearchPanel
            category={category}
            onCategoryChange={setCategory}
            onAdd={addRecord}
            onAddManual={addManualMedicine}
          />
          <PrescriptionPanel
            onPreview={() => undefined}
            onNew={() => undefined}
            onSave={() => void save()}
            isSaving={updateState.isLoading}
            isSaved={false}
            saveLabel="আপডেট করুন"
            savedLabel="আপডেট হয়েছে"
            showNew={false}
            showPreview={false}
          />
        </div>
      ) : null}
    </Modal>
  );
}
