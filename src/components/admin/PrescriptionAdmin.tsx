"use client";
import { useState } from "react";
import { Button, Input, Space, Table } from "antd";
import { Eye, Trash2 } from "lucide-react";
import { useGetAllPrescriptionsAdminQuery } from "@/redux/features/adminApi";
import { useDeletePrescriptionMutation, type PrescriptionSummary } from "@/redux/features/prescriptionApi";
import { formatDateTime } from "@/lib/format";
import { EmptyState, ErrorState, PageHeader, useConfirmDelete } from "@/components/ui";
import { PrescriptionModal } from "@/components/prescription/PrescriptionDocument";

export default function PrescriptionAdmin() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<PrescriptionSummary | null>(null);
  const confirmDelete = useConfirmDelete();
  const query = useGetAllPrescriptionsAdminQuery({ page, limit: 20, searchTerm, sortBy: "createdAt", sortOrder: "desc" });
  const [remove] = useDeletePrescriptionMutation();

  const askDelete = (p: PrescriptionSummary) =>
    confirmDelete({
      name: `${p.pName} (Rx #${p.id})`,
      warning: "প্রেসক্রিপশনটি স্থায়ীভাবে মুছে যাবে এবং এর QR কোড আর কাজ করবে না।",
      onConfirm: async () => {
        await remove(p.id).unwrap();
        // The delete mutation only refreshes the doctor list, so refresh this one too.
        await query.refetch();
      },
    });

  return (
    <>
      <PageHeader title="সব প্রেসক্রিপশন" description="ডাক্তারদের তৈরি প্রেসক্রিপশন, প্রতিটির সাথে QR কোড।"
        extra={<Input.Search allowClear enterButton="খুঁজুন" placeholder="রোগীর নাম বা ফোন" onSearch={(v) => { setSearchTerm(v.trim()); setPage(1); }} />} />
      {query.isError ? <ErrorState error={query.error} onRetry={query.refetch} /> : (
        <Table<PrescriptionSummary>
          rowKey="id"
          loading={query.isFetching}
          dataSource={query.data?.data?.data ?? []}
          scroll={{ x: 720 }}
          locale={{ emptyText: <EmptyState title="কোনো প্রেসক্রিপশন নেই" /> }}
          columns={[
            { title: "Rx", dataIndex: "id", width: 80, render: (id) => `${id}` },
            { title: "রোগী", dataIndex: "pName", render: (name) => <strong>{name}</strong> },
            { title: "বয়স", dataIndex: "pAge", width: 80 },
            { title: "ফোন", dataIndex: "phone" },
            { title: "তারিখ", dataIndex: "createdAt", render: formatDateTime },
            {
              title: "", key: "actions", width: 170,
              render: (_, p) => (
                <Space>
                  <Button icon={<Eye size={14} />} onClick={() => setSelected(p)}>দেখুন</Button>
                  <Button danger aria-label="ডিলিট" icon={<Trash2 size={14} />} onClick={() => askDelete(p)} />
                </Space>
              ),
            },
          ]}
          pagination={{ current: page, pageSize: 20, total: query.data?.data?.meta?.total ?? 0, onChange: setPage, showSizeChanger: false }}
        />
      )}
      <PrescriptionModal
        id={selected?.id ?? null}
        publicToken={selected?.publicToken}
        createdAt={selected?.createdAt}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
