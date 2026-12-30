"use client";
import { useEffect, useRef, useState } from "react";
import { App, Button, Input, Modal, Space, Tooltip } from "antd";
import { Download, MessageCircle, Printer } from "lucide-react";
import {
  useGetByPublicTokenPrescriptionQuery,
  useGetPrescriptionByIdQuery,
} from "@/redux/features/prescriptionApi";
import { fromApi, isPublicToken, prescriptionUrl, type SheetData } from "@/lib/rx";
import { toWhatsAppPhone } from "@/lib/format";
import { ErrorState, Loader } from "@/components/ui";
import PrescriptionSheet from "./PrescriptionSheet";

export function SheetWithActions({ data, color }: { data: SheetData; color?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { message } = App.useApp();
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState(data.patient.phone);
  useEffect(() => setPhone(data.patient.phone), [data.patient.phone]);
  const wa = toWhatsAppPhone(phone);
  const box = useRef<HTMLDivElement>(null);
  // Shrinks the A4 sheet to the screen width. PDF and print use a copy outside this box.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => el.style.setProperty("--fit", String(Math.min(1, el.clientWidth / 794))));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const download = async () => {
    if (!ref.current) {
      message.warning("প্রেসক্রিপশন এখনো প্রস্তুত হচ্ছে। আবার চেষ্টা করুন।");
      return;
    }
    setBusy(true);
    try {
      const { downloadSheet } = await import("./pdf");
      await downloadSheet(ref.current, `Rx-${data.id}-${data.patient.name || "patient"}`);
    } catch (error) {
      console.error(error);
      message.error("PDF তৈরি করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  };

  const whatsapp = () => {
    if (!wa) {
      message.warning("সঠিক WhatsApp নম্বর দিন।");
      return;
    }
    if (!data.publicToken || !isPublicToken(data.publicToken)) {
      message.warning("এই প্রেসক্রিপশনের public link পাওয়া যায়নি।");
      return;
    }
    const text = `Hello ${data.patient.name},\nPrescription: ${prescriptionUrl(data.publicToken!)}`;
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <>
      <div className="sheet-actions">
        <Button type="primary" icon={<Download size={15} />} loading={busy} onClick={download}>PDF ডাউনলোড</Button>
        <Button icon={<Printer size={15} />} onClick={async () => {
          if (!ref.current) {
            message.warning("প্রেসক্রিপশন এখনো প্রস্তুত হচ্ছে। আবার চেষ্টা করুন।");
            return;
          }
          const { printSheet } = await import("./pdf");
          await printSheet(ref.current);
        }}>প্রিন্ট</Button>
        <Space.Compact>
          <Input value={phone} status={wa ? undefined : "error"} aria-label="রোগীর WhatsApp নম্বর" placeholder="01XXXXXXXXX" onChange={(e) => setPhone(e.target.value)} />
          <Tooltip title={!wa ? "সঠিক WhatsApp নম্বর দিন" : undefined}>
            <span>
              <Button icon={<MessageCircle size={15} />} disabled={!wa} onClick={whatsapp}>WhatsApp</Button>
            </span>
          </Tooltip>
        </Space.Compact>
      </div>
      <div className="sheet-scroll" ref={box}><PrescriptionSheet ref={ref} data={data} color={color} /></div>
    </>
  );
}

export function PrescriptionDocument({
  id,
  publicToken,
  createdAt,
}: {
  id: number;
  publicToken?: string;
  createdAt?: string;
}) {
  const query = useGetPrescriptionByIdQuery(id);
  if (query.isLoading || query.isFetching) return <Loader label="প্রেসক্রিপশন আনা হচ্ছে…" />;
  if (query.isError || !query.data?.data) return <ErrorState error={query.error ?? "প্রেসক্রিপশন পাওয়া যায়নি।"} onRetry={query.refetch} />;
  const resolvedPublicToken =
    query.data.data.publicToken || publicToken || "";
  if (!isPublicToken(resolvedPublicToken)) {
    return <ErrorState error="প্রেসক্রিপশনের public token পাওয়া যায়নি বা সঠিক নয়।" />;
  }
  return (
    <SheetWithActions
      data={fromApi({
        ...query.data.data,
        publicToken: resolvedPublicToken,
        createdAt: query.data.data.createdAt || createdAt || "",
      })}
    />
  );
}

export function PublicPrescriptionDocument({ publicToken }: { publicToken: string }) {
  const query = useGetByPublicTokenPrescriptionQuery(publicToken, {
    skip: !publicToken,
  });
  if (query.isLoading || query.isFetching) return <Loader label="প্রেসক্রিপশন আনা হচ্ছে…" />;
  if (query.isError || !query.data?.data) {
    return <ErrorState error={query.error ?? "প্রেসক্রিপশন পাওয়া যায়নি।"} onRetry={query.refetch} />;
  }
  if (!isPublicToken(query.data.data.publicToken)) {
    return <ErrorState error="প্রেসক্রিপশনের public token পাওয়া যায়নি।" />;
  }
  return <SheetWithActions data={fromApi(query.data.data)} />;
}

export function PrescriptionModal({
  id,
  publicToken,
  createdAt,
  onClose,
}: {
  id: number | null;
  publicToken?: string;
  createdAt?: string;
  onClose: () => void;
}) {
  return (
    <Modal open={id !== null} onCancel={onClose} footer={null} width={870} centered destroyOnClose title={id !== null ? `প্রেসক্রিপশন ${id}` : ""}>
      {id !== null && (
        <PrescriptionDocument
          id={id}
          publicToken={publicToken}
          createdAt={createdAt}
        />
      )}
    </Modal>
  );
}
