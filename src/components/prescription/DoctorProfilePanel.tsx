"use client";
import { Alert, Button, Card, ColorPicker, Input, Tag } from "antd";
import { MapPin, Radio, Save, Square } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setDoctorField } from "@/redux/slices/prescriptionSlice";
import type { DoctorProfile } from "./PrescriptionPreview";

export type ChamberLocationStatus = "idle" | "requesting" | "watching" | "error" | "unsupported";
export type ChamberCoordinates = { latitude: number; longitude: number };

interface Props {
  profile: DoctorProfile;
  onProfileChange: (p: DoctorProfile) => void;
  themeColor: string;
  onThemeColorChange: (c: string) => void;
  onSave: () => void;
  isSaving: boolean;
  status: ChamberLocationStatus;
  locationError: string;
  coordinates: ChamberCoordinates | null;
  accuracy: number | null;
  onToggleLocation: () => void;
  onSaveCoordinates: () => void;
}

const doctorFields = [["name", "ডাক্তারের নাম *"], ["phone", "চেম্বার ফোন *"], ["address", "চেম্বার ঠিকানা *"]] as const;
const profileFields = [["degrees", "ডিগ্রি *"], ["specialty", "বিশেষত্ব / পদবি"], ["hospital", "হাসপাতাল / চেম্বার"], ["regNo", "BMDC রেজি. নং *"], ["hours", "রোগী দেখার সময়"]] as const;
const statusText = { idle: "বন্ধ", requesting: "অনুমতি চাওয়া হচ্ছে", watching: "লাইভ চালু", error: "সমস্যা", unsupported: "সমর্থিত নয়" };

export default function DoctorProfilePanel(p: Props) {
  const dispatch = useAppDispatch();
  const doctor = useAppSelector((s) => s.prescription.doctor);
  const live = p.status === "requesting" || p.status === "watching";

  return (
    <div className="stack narrow">
      <Card title="পেশাগত তথ্য (প্রেসক্রিপশনে ছাপা হবে)">
        <div className="form-grid">
          {doctorFields.map(([key, label]) => (
            <label key={key}>{label}<Input value={doctor[key]} onChange={(e) => dispatch(setDoctorField({ field: key, value: e.target.value }))} /></label>
          ))}
          {profileFields.map(([key, label]) => (
            <label key={key}>{label}<Input value={p.profile[key]} onChange={(e) => p.onProfileChange({ ...p.profile, [key]: e.target.value })} /></label>
          ))}
          <label>প্রেসক্রিপশনের রং<ColorPicker showText value={p.themeColor} onChange={(c) => p.onThemeColorChange(c.toHexString())} /></label>
        </div>
        <Button type="primary" icon={<Save size={15} />} loading={p.isSaving} onClick={p.onSave}>তথ্য সেভ করুন</Button>
      </Card>

      <Card title={<><MapPin size={16} /> চেম্বার লোকেশন</>} extra={<Tag color={p.status === "watching" ? "green" : p.status === "error" ? "red" : "default"}>{statusText[p.status]}</Tag>}>
        <p className="muted">
          Latitude <b>{p.coordinates?.latitude.toFixed(6) ?? "—"}</b> · Longitude <b>{p.coordinates?.longitude.toFixed(6) ?? "—"}</b> · Accuracy <b>{p.accuracy === null ? "—" : `${p.accuracy.toFixed(1)} m`}</b>
        </p>
        <div className="row">
          <Button type={live ? "default" : "primary"} danger={live} disabled={p.status === "unsupported"} icon={live ? <Square size={15} /> : <Radio size={15} />} onClick={p.onToggleLocation}>
            {live ? "শেয়ার বন্ধ করুন" : "লাইভ লোকেশন শেয়ার করুন"}
          </Button>
          <Button disabled={!p.coordinates} loading={p.isSaving} onClick={p.onSaveCoordinates}>বর্তমান লোকেশন সেভ করুন</Button>
        </div>
        {p.locationError && <Alert type="error" showIcon message={p.locationError} />}
        <p className="muted small">প্রোডাকশনে HTTPS লাগবে। ট্যাব আড়ালে গেলে শেয়ার বন্ধ হয়ে যায়।</p>
      </Card>
    </div>
  );
}
