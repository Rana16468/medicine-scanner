"use client";
import { App, Button, Card, Form, Input } from "antd";
import { useCreateAdminAccountMutation } from "@/redux/features/adminApi";
import { getApiErrorMessage } from "@/redux/api/error";
import { PageHeader } from "@/components/ui";

type Values = { name: string; phone: string; email: string; password: string };

export default function CreateAdmin() {
  const { message } = App.useApp();
  const [form] = Form.useForm<Values>();
  const [createAdmin, state] = useCreateAdminAccountMutation();

  const submit = async (values: Values) => {
    try {
      const { getDeviceInfo } = await import("./deviceInfo"); // large library, load only on submit
      const device = await getDeviceInfo(); // os, browser and device are detected automatically
      const result = await createAdmin({ ...values, ...device, role: "ADMIN", status: "ACTIVE", isVerify: true }).unwrap();
      message.success(result.message || "Admin account created.");
      form.resetFields();
    } catch (error) {
      message.error(getApiErrorMessage(error));
    }
  };

  return (
    <>
      <PageHeader title="নতুন অ্যাডমিন" description="নতুন অ্যাডমিন ক্যাটালগ ও প্রেসক্রিপশনের পূর্ণ অ্যাক্সেস পাবেন।" />
      <Card className="narrow">
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="name" label="নাম" rules={[{ required: true, whitespace: true, message: "নাম দিন" }]}><Input /></Form.Item>
          <Form.Item name="phone" label="ফোন" rules={[{ required: true, message: "ফোন নম্বর দিন" }]}><Input inputMode="tel" /></Form.Item>
          <Form.Item name="email" label="ইমেইল" rules={[{ required: true, type: "email", message: "সঠিক ইমেইল দিন" }]}><Input autoComplete="off" /></Form.Item>
          <Form.Item name="password" label="পাসওয়ার্ড" rules={[{ required: true, message: "পাসওয়ার্ড দিন" }]}><Input.Password autoComplete="new-password" /></Form.Item>
          <Button type="primary" htmlType="submit" loading={state.isLoading}>অ্যাডমিন তৈরি করুন</Button>
        </Form>
      </Card>
    </>
  );
}
