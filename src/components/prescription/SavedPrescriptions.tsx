"use client";
import { useState } from "react";
import { Button, Input, Table } from "antd";
import { Eye, Pencil } from "lucide-react";
import { useGetAllPrescriptionsQuery, type PrescriptionSummary } from "@/redux/features/prescriptionApi";
import { formatDateTime } from "@/lib/format";
import { EmptyState, ErrorState, PageHeader } from "@/components/ui";
import { PrescriptionModal } from "./PrescriptionDocument";
import PrescriptionEditModal from "./PrescriptionEditModal";

export default function SavedPrescriptions({ initialSearch = "" }: { initialSearch?: string }) {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selected, setSelected] = useState<PrescriptionSummary | null>(null);
  const [editTarget, setEditTarget] =
    useState<PrescriptionSummary | null>(null);
  const query = useGetAllPrescriptionsQuery({ page, limit: 20, searchTerm, sortBy: "createdAt", sortOrder: "desc" });

  return (
    <>
      <PageHeader title="সেভ করা প্রেসক্রিপশন" description="প্রতিটি প্রেসক্রিপশনে QR কোড আছে। খুলে ডাউনলোড, প্রিন্ট বা WhatsApp করুন।"
        extra={<Input.Search defaultValue={initialSearch} allowClear enterButton="খুঁজুন" placeholder="রোগীর নাম বা ফোন" onSearch={(v) => { setSearchTerm(v.trim()); setPage(1); }} />} />
      {query.isError ? <ErrorState error={query.error} onRetry={query.refetch} /> : (
        <Table<PrescriptionSummary>
          rowKey="id"
          loading={query.isFetching}
          dataSource={query.data?.data?.data ?? []}
          scroll={{ x: 640 }}
          locale={{ emptyText: <EmptyState title="কোনো প্রেসক্রিপশন নেই" /> }}
          columns={[
            { title: "Rx", dataIndex: "id", width: 80, render: (id) => `${id}` },
            { title: "রোগী", dataIndex: "pName", render: (name) => <strong>{name}</strong> },
            { title: "বয়স", dataIndex: "pAge", width: 80 },
            { title: "ফোন", dataIndex: "phone" },
            { title: "তারিখ", dataIndex: "createdAt", render: formatDateTime },
            {
              title: "",
              key: "actions",
              width: 170,
              render: (_, r) => (
                <>
                  <Button icon={<Eye size={14} />} onClick={() => setSelected(r)}>দেখুন</Button>
                  <Button icon={<Pencil size={14} />} onClick={() => setEditTarget(r)}>এডিট</Button>
                </>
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
      <PrescriptionEditModal
        prescription={editTarget}
        onClose={() => setEditTarget(null)}
      />
    </>
  );
}
