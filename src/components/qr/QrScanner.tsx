"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button, Card, Upload } from "antd";
import { Camera, ImageUp, Square } from "lucide-react";
import jsQR from "jsqr";
import { publicTokenFromQr } from "@/lib/rx";
import { PageHeader } from "@/components/ui";

const decode = (source: CanvasImageSource, width: number, height: number) => {
  const scale = Math.min(1, 1000 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx || !canvas.width) return null;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(image.data, image.width, image.height)?.data ?? null;
};

export default function QrScanner() {
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");

  const handle = useCallback((text: string | null) => {
    if (!text) return false;
    const publicToken = publicTokenFromQr(text);
    if (publicToken === null) {
      setError("এই QR কোডটি কোনো প্রেসক্রিপশনের নয়।");
      return false;
    }
    setError("");
    setActive(false);
    window.location.assign(`/prescription/${publicToken}`);
    return true;
  }, []);

  useEffect(() => {
    if (!active) return;
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    let stopped = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped || !video.current) return stream.getTracks().forEach((t) => t.stop());
        video.current.srcObject = stream;
        await video.current.play();
        timer = window.setInterval(() => {
          const v = video.current;
          if (v?.videoWidth) handle(decode(v, v.videoWidth, v.videoHeight));
        }, 300);
      } catch {
        if (stopped) return;
        setActive(false);
        setError("ক্যামেরা চালু করা যায়নি। ব্রাউজারে ক্যামেরার অনুমতি দিন (HTTPS লাগবে), অথবা ছবি আপলোড করুন।");
      }
    })();
    return () => {
      stopped = true;
      window.clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active, handle]);

  const fromFile = async (file: File) => {
    try {
      const bitmap = await createImageBitmap(file);
      const text = decode(bitmap, bitmap.width, bitmap.height);
      if (!text) setError("ছবিতে কোনো QR কোড পাওয়া যায়নি।");
      else handle(text);
    } catch {
      setError("ছবিটি পড়া যায়নি।");
    }
  };

  return (
    <>
      <PageHeader title="QR স্ক্যান" description="প্রেসক্রিপশনের QR কোড স্ক্যান করলে পুরো প্রেসক্রিপশন খুলে যাবে।" />
      <Card className="scan-card">
        <div className={`scan-stage ${active ? "on" : ""}`}>
          <video ref={video} playsInline muted />
          {!active && <Camera size={48} aria-hidden />}
        </div>
        <div className="scan-actions">
          <Button type="primary" icon={active ? <Square size={15} /> : <Camera size={15} />} onClick={() => { setError(""); setActive(!active); }}>
            {active ? "ক্যামেরা বন্ধ করুন" : "ক্যামেরা চালু করুন"}
          </Button>
          <Upload accept="image/*" showUploadList={false} beforeUpload={(f) => { void fromFile(f); return false; }}>
            <Button icon={<ImageUp size={15} />}>QR ছবি আপলোড</Button>
          </Upload>
        </div>
        {error && <Alert type="warning" showIcon message={error} />}
      </Card>
    </>
  );
}
