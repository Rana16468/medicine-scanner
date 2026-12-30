"use client";
import type { ReactNode } from "react";
import { Alert, App, Button, Empty, Spin } from "antd";
import { getApiErrorMessage } from "@/redux/api/error";

export function Loader({ label = "লোড হচ্ছে…", full = false }: { label?: string; full?: boolean }) {
  return (
    <div className={`loader ${full ? "loader-full" : ""}`} role="status">
      <Spin size="large" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "তথ্য আনা যায়নি" }: { error: unknown; onRetry?: () => void; title?: string }) {
  return (
    <Alert
      type="error"
      showIcon
      message={title}
      description={getApiErrorMessage(error)}
      action={onRetry && <Button size="small" onClick={onRetry}>আবার চেষ্টা করুন</Button>}
    />
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <Empty className="empty" description={title}>{children}</Empty>;
}

export function PageHeader({ title, description, extra }: { title: string; description?: string; extra?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {extra && <div className="page-head-extra">{extra}</div>}
    </header>
  );
}

/** Every delete in the app goes through this warning dialog. */
export function useConfirmDelete() {
  const { modal, message } = App.useApp();
  return ({ name, onConfirm, warning = "ডিলিট করলে এটা আর ফেরত আনা যাবে না।", success = "ডিলিট করা হয়েছে" }: {
    name: string;
    onConfirm: () => unknown;
    warning?: string;
    success?: string;
  }) =>
    modal.confirm({
      title: `"${name}" ডিলিট করবেন?`,
      content: warning,
      okText: "হ্যাঁ, ডিলিট করুন",
      cancelText: "বাতিল",
      okButtonProps: { danger: true },
      autoFocusButton: "cancel",
      centered: true,
      onOk: async () => {
        try {
          await onConfirm();
          message.success(success);
        } catch (error) {
          message.error(getApiErrorMessage(error, "ডিলিট করা যায়নি।"));
          throw error; // keeps the dialog open so the user can retry
        }
      },
    });
}
