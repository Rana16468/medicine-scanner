"use client";
import { Button, Modal } from "antd";
import { Save } from "lucide-react";
import type { SheetData } from "@/lib/rx";
import { SheetWithActions } from "./PrescriptionDocument";

export interface DoctorProfile {
  degrees: string;
  specialty: string;
  hospital: string;
  regNo: string;
  hours: string;
}

interface Props {
  open: boolean;
  data: SheetData;
  themeColor: string;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
}

export default function PrescriptionPreview({ open, data, themeColor, onClose, onSave, isSaving }: Props) {
  return (
    <Modal open={open} onCancel={onClose} footer={null} width={870} centered title="প্রেসক্রিপশন প্রিভিউ">
      {data.id === null && (
        <div className="save-first">
          <span>QR কোডসহ ডাউনলোড বা প্রিন্ট করতে আগে প্রেসক্রিপশনটি সেভ করুন।</span>
          <Button type="primary" icon={<Save size={15} />} loading={isSaving} onClick={onSave}>সেভ করে QR তৈরি করুন</Button>
        </div>
      )}
      <SheetWithActions data={data} color={themeColor} />
    </Modal>
  );
}
