"use client";
import { Button, Card, Input, InputNumber, Popconfirm, Segmented, Select, Tag } from "antd";
import { ArrowDown, ArrowUp, Eye, FilePlus, Save, Trash2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  removeDiagnosticTest, removeMedicine, reorderMedicine, setNotes, setPatientField, updateMedicine,
} from "@/redux/slices/prescriptionSlice";
import { EmptyState, useConfirmDelete } from "@/components/ui";

interface Props {
  onPreview: () => void;
  onNew: () => void;
  onSave: () => void;
  isSaving: boolean;
  isSaved: boolean;
  saveLabel?: string;
  savedLabel?: string;
  showNew?: boolean;
  showPreview?: boolean;
}

const slots = ["সকাল", "দুপুর", "রাত"];

export default function PrescriptionPanel({
  onPreview,
  onNew,
  onSave,
  isSaving,
  isSaved,
  saveLabel = "সেভ করুন",
  savedLabel = "সেভ হয়েছে",
  showNew = true,
  showPreview = true,
}: Props) {
  const dispatch = useAppDispatch();
  const confirmDelete = useConfirmDelete();
  const { patient, medicines, diagnosticTests, notes } = useAppSelector((s) => s.prescription);
  const set = (field: "name" | "age" | "phone" | "visitDate" | "gender", value: string) =>
    dispatch(setPatientField({ field, value }));

  return (
    <div className="stack">
      <div className="rx-bar">
        {showNew && (
          <Popconfirm title="বর্তমান রোগীর সব তথ্য মুছে যাবে?" okText="মুছে ফেলুন" cancelText="বাতিল" okButtonProps={{ danger: true }} onConfirm={onNew}>
            <Button icon={<FilePlus size={15} />}>নতুন রোগী</Button>
          </Popconfirm>
        )}
        {showPreview && <Button icon={<Eye size={15} />} onClick={onPreview}>প্রিভিউ ও QR</Button>}
        <Button type="primary" icon={<Save size={15} />} loading={isSaving} disabled={isSaved} onClick={onSave}>
          {isSaved ? savedLabel : saveLabel}
        </Button>
      </div>

      <Card title="রোগীর তথ্য" className="pane-patient">
        <div className="form-grid">
          <label>নাম<Input value={patient.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label>বয়স<Input inputMode="numeric" value={patient.age} onChange={(e) => set("age", e.target.value)} /></label>
          <label>ফোন<Input inputMode="tel" value={patient.phone} onChange={(e) => set("phone", e.target.value)} /></label>
          <label>তারিখ<Input type="date" value={patient.visitDate} onChange={(e) => set("visitDate", e.target.value)} /></label>
          <label>লিঙ্গ<Select value={patient.gender || undefined} placeholder="বেছে নিন"
            options={[{ value: "Male" }, { value: "Female" }]} onChange={(v) => set("gender", v)} /></label>
        </div>
      </Card>

      <Card className="pane-rx" title={<><span className="rx-mark">℞</span> ওষুধ ({medicines.length})</>}>
        {!medicines.length && <EmptyState title="ওষুধ খুঁজে যোগ করুন" />}
        {medicines.map((m, i) => {
          const update = (changes: Partial<typeof m>) => dispatch(updateMedicine({ id: m.id, changes }));
          const doses = (m.schedule || "1+1+1").split("+");
          return (
            <div className="med" key={m.id}>
              <div className="med-head">
                <strong>{m.name} {m.strength}</strong>
                {(m.isManual || m.sourceId === "manual") && <Tag color="gold">হাতে লেখা</Tag>}
                <Button type="text" size="small" aria-label="উপরে তুলুন" disabled={!i} icon={<ArrowUp size={14} />} onClick={() => dispatch(reorderMedicine({ from: i, to: i - 1 }))} />
                <Button type="text" size="small" aria-label="নিচে নামান" disabled={i === medicines.length - 1} icon={<ArrowDown size={14} />} onClick={() => dispatch(reorderMedicine({ from: i, to: i + 1 }))} />
                <Button type="text" size="small" danger aria-label={`${m.name} সরান`} icon={<Trash2 size={14} />}
                  onClick={() => confirmDelete({ name: m.name, warning: "ওষুধটি এই প্রেসক্রিপশন থেকে সরে যাবে।", success: "সরানো হয়েছে", onConfirm: () => dispatch(removeMedicine(m.id)) })} />
              </div>
              <div className="med-dose">
                <div className="dose-toggle">
                  {slots.map((label, d) => (
                    <button key={label} type="button" aria-pressed={doses[d] === "1"}
                      onClick={() => update({ schedule: doses.map((v, x) => (x === d ? (v === "1" ? "0" : "1") : v)).join("+") })}>
                      {label}
                    </button>
                  ))}
                </div>
                <Segmented value={m.instructions} options={["খাবার আগে", "খাবার পরে"]} onChange={(v) => update({ instructions: String(v) })} />
                <InputNumber min={1} placeholder="দিন" addonAfter="দিন" value={m.duration ? Number(m.duration) : null}
                  onChange={(v) => update({ duration: v ? String(v) : "" })} />
              </div>
            </div>
          );
        })}
      </Card>

      <Card className="pane-rx" title={`পরীক্ষা-নিরীক্ষা (${diagnosticTests.length})`}>
        {!diagnosticTests.length && <p className="muted">“ডায়াগনস্টিক টেস্ট” ট্যাব থেকে যোগ করুন।</p>}
        {diagnosticTests.map((t) => (
          <div className="med-head" key={t.id}>
            <strong>{t.name}</strong>
            <Button type="text" size="small" danger aria-label={`${t.name} সরান`} icon={<Trash2 size={14} />}
              onClick={() => confirmDelete({ name: t.name, warning: "টেস্টটি এই প্রেসক্রিপশন থেকে সরে যাবে।", success: "সরানো হয়েছে", onConfirm: () => dispatch(removeDiagnosticTest(t.id)) })} />
          </div>
        ))}
      </Card>

      <Card title="ক্লিনিক্যাল নোট" className="pane-rx">
        <Input.TextArea rows={4} value={notes} placeholder="রোগীর সমস্যা, BP, পরামর্শ, পরবর্তী সাক্ষাৎ…" onChange={(e) => dispatch(setNotes(e.target.value))} />
      </Card>
    </div>
  );
}
