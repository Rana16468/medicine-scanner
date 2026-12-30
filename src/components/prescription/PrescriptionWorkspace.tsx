"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { App } from "antd";
import { Input } from "antd";
import { FilePlus, Files, QrCode, UserRound } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  addDiagnosticTest,
  addMedicine,
  removeDiagnosticTest,
  removeMedicine,
  setDoctorField,
  setNotes,
  setPatientField,
  type MedicineSystem,
  type PrescriptionState,
} from "@/redux/slices/prescriptionSlice";
import {
  beginLogout,
  deleteToken,
  getToken,
  invalidateServerSession,
} from "@/app/utils/LocalStore";
import { baseApi } from "@/redux/api/baseApi";
import {
  useCreatePrescriptionMutation,
  useGetDoctorInformationQuery,
  useLazyGetAllPrescriptionsQuery,
  useUpdateDoctorInformationMutation,
} from "@/redux/features/prescriptionApi";
import { getApiErrorMessage } from "@/redux/api/error";
import { resetSession } from "@/redux/store";
import type { CatalogRecord } from "@/redux/features/catalogApi";
import { recordName } from "@/components/catalog/useCatalog";
import type { CategoryKey } from "@/components/catalog/config";
import PortalShell from "@/components/layout/PortalShell";
import QrScanner from "@/components/qr/QrScanner";
import { ErrorState, Loader, PageHeader } from "@/components/ui";
import { fromDraft, toPrescriptionPayload } from "@/lib/rx";
import SearchPanel from "./SearchPanel";
import PrescriptionPanel from "./PrescriptionPanel";
import DoctorProfilePanel, { type ChamberCoordinates, type ChamberLocationStatus } from "./DoctorProfilePanel";
import PrescriptionPreview, { type DoctorProfile } from "./PrescriptionPreview";
import SavedPrescriptions from "./SavedPrescriptions";

const DOCTOR_KEY = "RogeAchi-prescription-doctor";
const THEME_KEY = "RogeAchi-prescription-theme";
const emptyProfile: DoctorProfile = {
  degrees: "",
  specialty: "",
  hospital: "",
  regNo: "",
  hours: "",
};
const today = () => new Date().toLocaleDateString("en-CA");
const LOCATION_MIN_INTERVAL_MS = 5000;
const LOCATION_MIN_DISTANCE_METERS = 15;
const INSECURE_LOCATION_MESSAGE =
  "Live location requires HTTPS in production. Open this page over HTTPS.";

const isInsecureLocationContext = () =>
  typeof window !== "undefined" &&
  !["localhost", "127.0.0.1", "[::1]"].includes(
    window.location.hostname,
  ) &&
  (window.isSecureContext === false ||
    window.location.protocol !== "https:");

const distanceInMeters = (
  from: ChamberCoordinates,
  to: ChamberCoordinates,
) => {
  const earthRadiusMeters = 6371000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return earthRadiusMeters * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export default function PrescriptionWorkspace() {
  const dispatch = useAppDispatch();
  const prescription = useAppSelector((state) => state.prescription);
  const { message, modal } = App.useApp();
  const [category, setCategory] = useState<CategoryKey>("allopathic");
  const [view, setView] = useState("new");
  const [history, setHistory] = useState("");
  const [step, setStep] = useState("patient");
  const [saved, setSaved] = useState<{
    id: number | null;
    publicToken: string | null;
    createdAt: string;
    signature: string;
  } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [themeColor, setThemeColor] = useState("#0f766e");
  const [profile, setProfile] = useState(emptyProfile);
  const [loaded, setLoaded] = useState(false);
  const [locationStatus, setLocationStatus] =
    useState<ChamberLocationStatus>("idle");
  const [locationError, setLocationError] = useState("");
  const [coordinates, setCoordinates] =
    useState<ChamberCoordinates | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const isLoggingOutRef = useRef(false);
  const hasFixRef = useRef(false);
  const lastMutationRef = useRef<
    { at: number; coordinates: ChamberCoordinates } | null
  >(null);

  const doctorInfoQuery = useGetDoctorInformationQuery();
  const [findPrescriptions] = useLazyGetAllPrescriptionsQuery();
  const [updateDoctorInfo, doctorUpdateState] =
    useUpdateDoctorInformationMutation();
  const [createPrescription, prescriptionCreateState] =
    useCreatePrescriptionMutation();

  const clearLocationWatch = useCallback(() => {
    if (
      typeof window === "undefined" ||
      !("geolocation" in navigator) ||
      watchIdRef.current === null
    ) {
      return;
    }
    navigator.geolocation.clearWatch(watchIdRef.current);
    watchIdRef.current = null;
  }, []);

  const stopLiveLocation = useCallback(() => {
    clearLocationWatch();
    hasFixRef.current = false;
    lastMutationRef.current = null;
    setLocationStatus("idle");
    setLocationError("");
  }, [clearLocationWatch]);

  const logout = useCallback(() => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;
    stopLiveLocation();

    const token = getToken();
    beginLogout();
    if (!deleteToken()) console.error("Could not clear the doctor session.");
    dispatch(resetSession());
    dispatch(baseApi.util.resetApiState());
    try {
      localStorage.removeItem(DOCTOR_KEY);
    } catch (error) {
      console.error("Could not clear doctor preferences:", error);
    }
    void invalidateServerSession(token);
    window.location.replace("/doctor_login");
  }, [dispatch, stopLiveLocation]);

  const saveDoctorCoordinates = useCallback(
    async (
      nextCoordinates: ChamberCoordinates,
      source: "live" | "manual",
    ) => {
            try {
        const result = await updateDoctorInfo({
          name: prescription.doctor.name.trim(),
          cPhoneNumber: prescription.doctor.phone.trim(),
          cAddress: prescription.doctor.address.trim(),
          degrees: profile.degrees.trim(),
          specialty: profile.specialty.trim(),
          hospitalName: profile.hospital.trim(),
          bmdcRegNo: profile.regNo.trim(),
          latitude: nextCoordinates.latitude,
          longitude: nextCoordinates.longitude,
        }).unwrap();
        if (source === "manual") message.success(result.message || "লোকেশন সেভ হয়েছে।");
      } catch (error) {
        message.error({ key: "location", content: getApiErrorMessage(error, "লোকেশন সেভ করা যায়নি।") });
      }
    },
    [prescription.doctor, profile, updateDoctorInfo, message],
  );
  const saveDoctorCoordinatesRef = useRef(saveDoctorCoordinates);
  saveDoctorCoordinatesRef.current = saveDoctorCoordinates;

  const handleLocationPosition = useCallback(
    (position: GeolocationPosition) => {
      const nextCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      const nextAccuracy = position.coords.accuracy;
      if (hasFixRef.current && nextAccuracy > 100) return;

      hasFixRef.current = true;
      setLocationStatus("watching");
      setLocationError("");
      setCoordinates(nextCoordinates);
      setAccuracy(nextAccuracy);

      const now = Date.now();
      const previousMutation = lastMutationRef.current;
      const movedMeters = previousMutation
        ? distanceInMeters(previousMutation.coordinates, nextCoordinates)
        : Infinity;
      if (
        !previousMutation ||
        now - previousMutation.at >= LOCATION_MIN_INTERVAL_MS ||
        movedMeters >= LOCATION_MIN_DISTANCE_METERS
      ) {
        lastMutationRef.current = {
          at: now,
          coordinates: nextCoordinates,
        };
        void saveDoctorCoordinatesRef.current(nextCoordinates, "live");
      }
    },
    [],
  );

  const startLiveLocation = useCallback(() => {
    clearLocationWatch();
    hasFixRef.current = false;
    lastMutationRef.current = null;
    setLocationError("");

    if (isInsecureLocationContext()) {
      setLocationStatus("error");
      setLocationError(INSECURE_LOCATION_MESSAGE);
      return;
    }
    if (
      typeof window === "undefined" ||
      !("geolocation" in navigator)
    ) {
      setLocationStatus("unsupported");
      return;
    }

    setLocationStatus("requesting");
    try {
      const watchId = navigator.geolocation.watchPosition(
        handleLocationPosition,
        (error) => {
          clearLocationWatch();
          setLocationStatus("error");
          if (error.code === 1) {
            setLocationError(
              "Location permission was denied. Allow location access in your browser settings.",
            );
          } else if (error.code === 3) {
            setLocationError(
              "Location request timed out. Move outdoors or try again.",
            );
          } else if (error.code === 2) {
            setLocationError(
              "Location is unavailable. Check your device location or GPS.",
            );
          } else {
            setLocationError(
              "Could not access location. Check browser permission and connection.",
            );
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 3000,
        },
      );
      watchIdRef.current = watchId;
    } catch {
      setLocationStatus("error");
      setLocationError(
        "Could not start location sharing. Check browser permission and HTTPS.",
      );
    }
  }, [clearLocationWatch, handleLocationPosition]);

  const saveCurrentCoordinates = useCallback(() => {
    if (!coordinates) {
      message.warning("আগে লাইভ লোকেশন চালু করুন।");
      return;
    }
    void saveDoctorCoordinates(coordinates, "manual");
  }, [coordinates, saveDoctorCoordinates, message]);

  useEffect(() => {
    dispatch(setPatientField({ field: "visitDate", value: today() }));
    try {
      const saved = JSON.parse(localStorage.getItem(DOCTOR_KEY) || "{}");
      setProfile({ ...emptyProfile, ...saved.profile });
      (["name", "phone", "address"] as const).forEach((field) => {
        if (saved.doctor?.[field]) {
          dispatch(setDoctorField({ field, value: saved.doctor[field] }));
        }
      });
      setThemeColor(localStorage.getItem(THEME_KEY) || "#0f766e");
    } catch (error) {
      console.error("Could not load prescription preferences:", error);
    }
    setLoaded(true);
  }, [dispatch]);

  useEffect(() => {
    if (isInsecureLocationContext()) {
      setLocationStatus("error");
      setLocationError(INSECURE_LOCATION_MESSAGE);
    } else if (
      typeof window === "undefined" ||
      !("geolocation" in navigator)
    ) {
      setLocationStatus("unsupported");
    }

    const handleVisibilityChange = () => {
      if (document.hidden) stopLiveLocation();
    };
    const handlePageHide = () => stopLiveLocation();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
      window.removeEventListener("pagehide", handlePageHide);
      clearLocationWatch();
    };
  }, [clearLocationWatch, stopLiveLocation]);

  useEffect(() => {
    if (!doctorInfoQuery.isSuccess) return;
    const info = doctorInfoQuery.data?.data;
    if (!info) return;

    setProfile({
      degrees: info.degrees,
      specialty: info.specialty || "",
      hospital: info.hospitalName || "",
      regNo: info.bmdcRegNo,
      hours: profile.hours,
    });
    dispatch(setDoctorField({ field: "name", value: info.user.name }));
    dispatch(setDoctorField({ field: "phone", value: info.cPhoneNumber }));
    dispatch(setDoctorField({ field: "address", value: info.cAddress }));
  }, [dispatch, doctorInfoQuery.data, doctorInfoQuery.isSuccess, profile.hours]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        DOCTOR_KEY,
        JSON.stringify({ profile, doctor: prescription.doctor }),
      );
      localStorage.setItem(THEME_KEY, themeColor);
    } catch (error) {
      console.error("Could not save prescription preferences:", error);
    }
  }, [loaded, profile, prescription.doctor, themeColor]);

  const newPrescription = () => {
    prescription.medicines.forEach((medicine) =>
      dispatch(removeMedicine(medicine.id)),
    );
    prescription.diagnosticTests.forEach((test) =>
      dispatch(removeDiagnosticTest(test.id)),
    );
    (["name", "age", "gender", "phone"] as const).forEach((field) =>
      dispatch(setPatientField({ field, value: "" })),
    );
    dispatch(setPatientField({ field: "visitDate", value: today() }));
    dispatch(setNotes(""));
    setSaved(null);
    setStep("patient");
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

  const addManualMedicine = (
    name: string,
  ): "added" | "duplicate" | "empty" => {
    if (category === "diagnostic") {
      const test = name.trim();
      if (!test) return "empty" as const;
      if (prescription.diagnosticTests.some((t) => t.name.trim().toLowerCase() === test.toLowerCase())) return "duplicate" as const;
      dispatch(addDiagnosticTest({ sourceId: "manual", name: test, category: "diagnostic", instructions: "" }));
      return "added" as const;
    }
    const trimmedName = name.trim();
    if (!trimmedName) return "empty";

    const normalizedName = trimmedName.toLocaleLowerCase();
    if (
      prescription.medicines.some(
        (medicine) =>
          medicine.name.trim().toLocaleLowerCase() === normalizedName,
      )
    ) {
      return "duplicate";
    }

    addMed(trimmedName, "manual", true);
    return "added";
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

  const signature = JSON.stringify(toPrescriptionPayload(prescription));
  const isSaved = saved?.signature === signature;
  const savedId = isSaved ? saved.id : null;
  const savedPublicToken = isSaved ? saved.publicToken : null;
  const savedCreatedAt = isSaved ? saved.createdAt : "";

  const savePrescription = async () => {
    if (isSaved) return;
    const age = Number(prescription.patient.age);
    const { name, phone } = prescription.patient;
    if (!name.trim() || !Number.isInteger(age) || age <= 0 || !phone.trim()) {
      setStep("patient");
      message.warning("রোগীর নাম, বয়স (পূর্ণসংখ্যা) ও ফোন নম্বর দিন।");
      return;
    }
    if (!prescription.medicines.length && !prescription.diagnosticTests.length) {
      setStep("search");
      message.warning("অন্তত একটি ওষুধ বা টেস্ট যোগ করুন।");
      return;
    }

    const payload = toPrescriptionPayload(prescription);
    let result;
    try {
      result = await createPrescription(payload).unwrap();
    } catch (error) {
      message.error(getApiErrorMessage(error, "প্রেসক্রিপশন সেভ করা যায়নি।"));
      return;
    }

    const responseData = result.data as
      | { id?: number; publicToken?: string; createdAt?: string }
      | undefined;
    let id = responseData?.id ?? null;
    let publicToken = responseData?.publicToken ?? null;
    let createdAt = responseData?.createdAt ?? "";
    if (id === null || publicToken === null) {
      try {
        const list = await findPrescriptions({
          page: 1, limit: 5, searchTerm: payload.prescription.phone, sortBy: "createdAt", sortOrder: "desc",
        }).unwrap();
        const match = list.data?.data.find((p) =>
          p.pName === payload.prescription.pName && p.pAge === payload.prescription.pAge && p.phone === payload.prescription.phone,
        );
        id = match?.id ?? id;
        publicToken = match?.publicToken ?? publicToken;
        createdAt = match?.createdAt ?? createdAt;
      } catch (error) {
        console.error("Saved, but the new prescription id could not be read:", error);
      }
    }
    setSaved({ id, publicToken, createdAt, signature: JSON.stringify(payload) });
    if (publicToken === null) message.warning("সেভ হয়েছে। QR পেতে সেভ করা তালিকা থেকে খুলুন।");
    else message.success(result.message || "প্রেসক্রিপশন সেভ হয়েছে।");
  };

  const saveDoctorInfo = async () => {
    if (
      !prescription.doctor.name.trim() ||
      prescription.doctor.phone.trim().length < 11 ||
      prescription.doctor.address.trim().length < 5 ||
      profile.degrees.trim().length < 2 ||
      profile.regNo.trim().length < 3
    ) {
      message.warning("নাম, ফোন, ঠিকানা, ডিগ্রি ও BMDC রেজিস্ট্রেশন পূরণ করুন।");
      return;
    }

    try {
      const result = await updateDoctorInfo({
        name: prescription.doctor.name.trim(),
        cPhoneNumber: prescription.doctor.phone.trim(),
        cAddress: prescription.doctor.address.trim(),
        degrees: profile.degrees.trim(),
        specialty: profile.specialty.trim() || undefined,
        hospitalName: profile.hospital.trim() || undefined,
        bmdcRegNo: profile.regNo.trim(),
      }).unwrap();
      message.success(result.message || "তথ্য সেভ হয়েছে।");
    } catch (error) {
      message.error(getApiErrorMessage(error, "তথ্য সেভ করা যায়নি।"));
    }
  };

  const live = locationStatus === "requesting" || locationStatus === "watching";
  const confirmLogout = () =>
    modal.confirm({
      title: "লগ আউট করবেন?",
      content: live
        ? "লাইভ লোকেশন বন্ধ হবে এবং সেভ না করা প্রেসক্রিপশন মুছে যাবে।"
        : "সেভ না করা প্রেসক্রিপশন মুছে যাবে।",
      okText: "লগ আউট",
      cancelText: "থাকুন",
      okButtonProps: { danger: true },
      centered: true,
      onOk: logout,
    });

  return (
    <PortalShell
      variant="doctor"
      title="ডাক্তার পোর্টাল"
      userName={prescription.doctor.name || "ডাক্তার"}
      userSub={profile.specialty || profile.degrees || "প্রোফাইল সম্পূর্ণ করুন"}
      active={view}
      onSelect={(key) => { setHistory(""); setView(key); }}
      onLogout={confirmLogout}
      mobileTabs={[
        { key: "new", icon: <FilePlus size={21} />, label: "লিখুন" },
        { key: "saved", icon: <Files size={21} />, label: "সেভ করা" },
        { key: "scan", icon: <QrCode size={21} />, label: "স্ক্যান" },
        { key: "profile", icon: <UserRound size={21} />, label: "প্রোফাইল" },
      ]}
      items={[
        { key: "new", icon: <FilePlus size={17} />, label: "প্রেসক্রিপশন লিখুন" },
        { key: "saved", icon: <Files size={17} />, label: "সেভ করা প্রেসক্রিপশন" },
        { key: "scan", icon: <QrCode size={17} />, label: "QR স্ক্যান" },
        { key: "profile", icon: <UserRound size={17} />, label: "চেম্বার প্রোফাইল" },
      ]}>
      {view === "new" && (
        <>
          <PageHeader
            title={prescription.doctor.name ? `স্বাগতম, ${prescription.doctor.name}` : "নতুন প্রেসক্রিপশন"}
            description="বামে ওষুধ বেছে নিন, ডানে মাত্রা ঠিক করুন, তারপর সেভ করলেই QR তৈরি।"
          />
          <Input.Search className="history-search" allowClear inputMode="tel" maxLength={20} enterButton="পুরোনো হিস্ট্রি"
            placeholder="রোগীর ফোন নম্বর" aria-label="রোগীর ফোন নম্বর দিয়ে খুঁজুন"
            onSearch={(v) => { if (v.trim()) { setHistory(v.trim()); setView("saved"); window.scrollTo(0, 0); } }} />
          <div className="rx-steps">
            {[
              ["patient", "রোগী"],
              ["search", "যোগ করুন"],
              ["rx", `প্রেসক্রিপশন (${prescription.medicines.length + prescription.diagnosticTests.length})`],
            ].map(([key, label]) => (
              <button key={key} type="button" aria-pressed={step === key} onClick={() => { setStep(key); window.scrollTo(0, 0); }}>
                {label}
              </button>
            ))}
          </div>
          <div className="rx-layout" data-step={step}>
            <SearchPanel category={category} onCategoryChange={setCategory} onAdd={addRecord} onAddManual={addManualMedicine} />
            <PrescriptionPanel
              onPreview={() => setPreviewOpen(true)}
              onNew={newPrescription}
              onSave={savePrescription}
              isSaving={prescriptionCreateState.isLoading}
              isSaved={isSaved}
            />
          </div>
        </>
      )}
      {view === "saved" && <SavedPrescriptions initialSearch={history} />}
      {view === "scan" && <QrScanner />}
      {view === "profile" && (
        <>
          <PageHeader title="চেম্বার প্রোফাইল" description="এই তথ্য আপনার প্রেসক্রিপশনের উপরে দেখাবে।" />
          {doctorInfoQuery.isLoading ? <Loader /> : doctorInfoQuery.isError ? (
            <ErrorState error={doctorInfoQuery.error} onRetry={doctorInfoQuery.refetch} />
          ) : null}
          <DoctorProfilePanel
            profile={profile}
            onProfileChange={setProfile}
            themeColor={themeColor}
            onThemeColorChange={setThemeColor}
            onSave={saveDoctorInfo}
            isSaving={doctorUpdateState.isLoading}
            status={locationStatus}
            locationError={locationError}
            coordinates={coordinates}
            accuracy={accuracy}
            onToggleLocation={live ? stopLiveLocation : startLiveLocation}
            onSaveCoordinates={saveCurrentCoordinates}
          />
        </>
      )}
      <PrescriptionPreview
        open={previewOpen}
        data={fromDraft(prescription, profile, savedId, savedPublicToken, savedCreatedAt)}
        themeColor={themeColor}
        onClose={() => setPreviewOpen(false)}
        onSave={savePrescription}
        isSaving={prescriptionCreateState.isLoading}
      />
    </PortalShell>
  );
}
