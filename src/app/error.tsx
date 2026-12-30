"use client";
import { useEffect } from "react";
import { Button, Result } from "antd";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return <Result status="error" title="কিছু একটা সমস্যা হয়েছে" subTitle="পেজটি আবার চেষ্টা করুন।" extra={<Button type="primary" onClick={reset}>আবার চেষ্টা করুন</Button>} />;
}
