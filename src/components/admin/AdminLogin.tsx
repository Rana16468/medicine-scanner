"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Form, Input } from "antd";
import { ShieldCheck } from "lucide-react";
import { tokenRecorded, tokenVarified } from "@/app/utils/LocalStore";
import { useAdminLoginMutation } from "@/redux/features/adminApi";
import { getApiErrorMessage } from "@/redux/api/error";
import { nextPath } from "@/components/layout/RequireRole";

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [login, { isLoading }] = useAdminLoginMutation();

  useEffect(() => {
    if (tokenVarified()?.role === "ADMIN") router.replace("/admin");
  }, [router]);

  const submit = async (values: { email: string; password: string }) => {
    setError("");
    try {
      const result = await login({ ...values, browser: navigator.userAgent }).unwrap();
      if (!tokenRecorded(result.data.accessToken)) return setError("The server returned an invalid access token.");
      router.replace(nextPath("/admin"));
    } catch (e) {
      setError(getApiErrorMessage(e, "Unable to sign in."));
    }
  };

  return (
    <main className="auth auth-admin">
      <section className="auth-card">
        <ShieldCheck size={36} aria-hidden />
        <h1>অ্যাডমিন লগইন</h1>
        <p>ক্যাটালগ ও প্রেসক্রিপশন পরিচালনার জন্য।</p>
        <Form layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item name="email" label="ইমেইল" rules={[{ required: true, type: "email", message: "সঠিক ইমেইল দিন" }]}><Input size="large" autoComplete="username" /></Form.Item>
          <Form.Item name="password" label="পাসওয়ার্ড" rules={[{ required: true, message: "পাসওয়ার্ড দিন" }]}><Input.Password size="large" autoComplete="current-password" /></Form.Item>
          {error && <Alert type="error" showIcon message={error} />}
          <Button block size="large" type="primary" htmlType="submit" loading={isLoading}>লগইন করুন</Button>
        </Form>
      </section>
    </main>
  );
}
