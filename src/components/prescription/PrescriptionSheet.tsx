"use client";
import { forwardRef, useEffect, useState, type CSSProperties } from "react";
import QRCode from "qrcode";
import { bn, doseText, durationText, formatDate, formatDateTime, mealText } from "@/lib/format";
import { isPublicToken, prescriptionUrl, type SheetData } from "@/lib/rx";

function RxQr({ id, publicToken }: { id: number | null; publicToken: string | null }) {
  const [src, setSrc] = useState("");
  const validPublicToken = Boolean(publicToken && isPublicToken(publicToken));
  useEffect(() => {
    setSrc("");
    if (!validPublicToken || !publicToken) return;
    let live = true;
    QRCode.toDataURL(prescriptionUrl(publicToken), { width: 240, margin: 1, errorCorrectionLevel: "M" })
      .then((url) => live && setSrc(url))
      .catch((error) => console.error("QR generation failed:", error));
    return () => { live = false; };
  }, [publicToken, validPublicToken]);

  return (
    <figure className="sheet-qr">
      {src ? <img src={src} alt="প্রেসক্রিপশনের QR কোড" /> : <div>{validPublicToken ? "QR…" : "সেভ করলে QR আসবে"}</div>}
      {id !== null && <figcaption>Rx #{id}</figcaption>}
    </figure>
  );
}

const PrescriptionSheet = forwardRef<HTMLElement, { data: SheetData; color?: string }>(
  function PrescriptionSheet({ data, color = "#0F766E" }, ref) {
    const { doctor, patient, medicines, tests, notes, id, publicToken, createdAt } = data;
    return (
      <article ref={ref} className="sheet" style={{ "--accent": color } as CSSProperties}>
        <header className="sheet-head">
          <div>
            <h2>{doctor.name || "ডাক্তারের নাম"}</h2>
            <p>{doctor.degrees}</p>
            <p>{doctor.specialty}</p>
            {doctor.regNo && <p>BMDC Reg. No: {doctor.regNo}</p>}
          </div>
          <div className="right">
            <h3>{doctor.hospital}</h3>
            <p>{doctor.address}</p>
            <p>{doctor.hours}</p>
            {doctor.phone && <p>ফোন: {doctor.phone}</p>}
          </div>
        </header>

        <section className="sheet-patient">
          <span>নাম <b>{patient.name}</b></span>
          <span>বয়স <b>{patient.age && `${bn(patient.age)} বছর`}</b></span>
          {patient.gender && <span>লিঙ্গ <b>{patient.gender}</b></span>}
          <span>ফোন <b>{patient.phone}</b></span>
          <span>তারিখ <b>{createdAt ? formatDateTime(createdAt) : formatDate(patient.date)}</b></span>
        </section>

        <div className="sheet-body">
          <aside>
            <h4>Investigations</h4>
            {tests.length ? <ul>{tests.map((t, i) => <li key={i}>{t}</li>)}</ul> : <p>—</p>}
            {notes && (<><h4>Clinical notes</h4><p className="pre">{notes}</p></>)}
          </aside>
          <section>
            <div className="sheet-rx">℞</div>
            <table>
              <thead><tr><th>#</th><th>ওষুধ</th><th>মাত্রা</th><th>কখন</th><th>কতদিন</th></tr></thead>
              <tbody>
                {medicines.map((m, i) => (
                  <tr key={i}>
                    <td>{bn(i + 1)}</td>
                    <td><strong>{m.name}</strong></td>
                    <td>{bn(m.frequency)}<small>{doseText(m.frequency)}</small></td>
                    <td>{mealText(m.meal)}</td>
                    <td>{durationText(m.duration)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <footer className="sheet-foot">
          <RxQr id={id} publicToken={publicToken} />
          <p>পরবর্তী সাক্ষাতের সময় প্রেসক্রিপশনটি সাথে আনবেন।</p>
          <div className="sheet-sign">{doctor.name}<br />স্বাক্ষর ও সিল</div>
        </footer>
      </article>
    );
  },
);

export default PrescriptionSheet;
