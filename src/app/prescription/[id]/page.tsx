"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "antd";
import RequireRole from "@/components/layout/RequireRole";
import {
  PrescriptionDocument,
  PublicPrescriptionDocument,
} from "@/components/prescription/PrescriptionDocument";
import { ErrorState } from "@/components/ui";
import { isPublicToken } from "@/lib/rx";

export default function Page() {
  const param = useParams<{ id: string }>().id;
  const id = Number(param);
  if (isPublicToken(param)) {
    return (
      <main className="doc-page">
        <Link href="/"><Button>হোমে যান</Button></Link>
        <PublicPrescriptionDocument publicToken={param} />
      </main>
    );
  }
  if (!/^\d+$/.test(param)) {
    return (
      <main className="doc-page">
        <Link href="/"><Button>হোমে যান</Button></Link>
        <ErrorState error="প্রেসক্রিপশনের public token সঠিক নয়।" />
      </main>
    );
  }
  return (
    <RequireRole roles={["DOCTOR", "ADMIN"]}>
      <main className="doc-page">
        <Link href="/"><Button>হোমে যান</Button></Link>
        {Number.isInteger(id) && id > 0 ? <PrescriptionDocument id={id} /> : <ErrorState error="প্রেসক্রিপশনের নম্বরটি সঠিক নয়।" />}
      </main>
    </RequireRole>
  );
}
