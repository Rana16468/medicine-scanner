"use client";
import { useEffect, useRef, useState } from "react";
import { Alert, Button, Slider, Space, Tag } from "antd";
import { Camera, ScanLine } from "lucide-react";

const ignore = /^(tablets?|capsules?|syrup|each|contains|store|keep|children|reach|manufactured|mfg|exp|batch|price|ltd|limited|pharma\w*|bp|usp|mg|ml)$/i;

const candidates = (text: string) => {
  const lines = text.split("\n").map((l) => l.replace(/[^A-Za-z0-9 -]+/g, " ").split(/\s+/)
    .filter((w) => w.length > 1 && !ignore.test(w)).join(" ")).filter((l) => /[A-Za-z]{3}/.test(l));
  const words = lines.flatMap((l) => l.split(" ")).filter((w) => /[A-Za-z]{3}/.test(w));
  return Array.from(new Set([...lines, ...words])).slice(0, 12);
};

export default function LiveCamera({ onPick, autoPick = false }: { onPick: (term: string) => void; autoPick?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const worker = useRef<import("tesseract.js").Worker | null>(null);
  const alive = useRef(true);
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(1.5);
  const [words, setWords] = useState<string[]>([]);
  const [failure, setFailure] = useState("");

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setOn(false);
  };

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stream.current?.getTracks().forEach((t) => t.stop());
      void worker.current?.terminate();
      worker.current = null;
    };
  }, []);

  const start = async () => {
    setFailure("");
    setBusy(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      if (!alive.current) return media.getTracks().forEach((t) => t.stop());
      stream.current = media;
      video.current!.srcObject = media;
      await video.current!.play();
      setOn(true);
    } catch {
      setFailure("ক্যামেরা চালু হয়নি। ব্রাউজারে ক্যামেরার অনুমতি দিন। ক্যামেরা শুধু HTTPS বা localhost-এ চলে।");
    } finally {
      setBusy(false);
    }
  };

  const capture = async () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    // only the part inside the frame, at the chosen zoom
    const sw = (v.videoWidth * 0.84) / zoom, sh = (v.videoHeight * 0.36) / zoom;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = Math.round((1200 * sh) / sw);
    canvas.getContext("2d")!.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
    setBusy(true);
    setFailure("");
    try {
      if (!worker.current) {
        const { createWorker } = await import("tesseract.js"); // loaded only when used
        const created = await createWorker("eng");
        if (!alive.current) return void created.terminate();
        worker.current = created;
      }
      const { data } = await worker.current.recognize(canvas);
      const found = candidates(data.text);
      setWords(found);
      if (!found.length) setFailure("নাম পড়া যায়নি। আলোতে ধরুন, জুম করে নামটি ফ্রেমের ভেতরে রাখুন।");
      else if (autoPick) onPick(found[0]);
    } catch {
      setFailure("লেখা পড়া যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cam">
      <div className="cam-stage" data-on={on}>
        <video ref={video} playsInline muted style={{ transform: `scale(${zoom})` }} />
        {on ? <div className="cam-frame" aria-hidden /> : <Camera size={40} aria-hidden />}
      </div>
      {on ? (
        <>
          <label className="cam-zoom">জুম<Slider min={1} max={4} step={0.1} value={zoom} onChange={setZoom} /></label>
          <Space wrap>
            <Button type="primary" size="large" icon={<ScanLine size={17} />} loading={busy} onClick={capture}>নাম পড়ুন</Button>
            <Button size="large" onClick={stop}>ক্যামেরা বন্ধ করুন</Button>
          </Space>
        </>
      ) : (
        <Button type="primary" size="large" icon={<Camera size={17} />} loading={busy} onClick={start}>ক্যামেরা চালু করুন</Button>
      )}
      {failure && <Alert type="warning" showIcon message={failure} />}
      {words.length > 0 && (
        <Space wrap>
          <span>সঠিক নামটি চাপুন:</span>
          {words.map((t) => <Tag.CheckableTag key={t} checked={false} onChange={() => onPick(t)}>{t}</Tag.CheckableTag>)}
        </Space>
      )}
    </div>
  );
}
