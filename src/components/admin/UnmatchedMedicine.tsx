"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Card, Empty, Input, message, Popconfirm, Table, Tag, Typography } from "antd";
import type { TableColumnsType } from "antd";
import { Search, Trash2 } from "lucide-react";

import { getApiErrorMessage } from "@/redux/api/error";
import { PageHeader } from "@/components/ui";
import {
  useDeleteUnMatchMedicineMutation,
  useGetAllUnMatchMedicineQuery,
} from "@/redux/features/prescriptionApi";

type Medicine = {
  id: number;
  medicineName: string;
  duration: string | null;
  frequency: string | null;
  mealTiming: string | null;
};

type MedicineList = {
  data: Medicine[];
  meta: { page: number; limit: number; total: number; totalPage: number };
};

const MEAL_TIMING: Record<string, { label: string; color: string }> = {
  AFTER_MEAL: { label: "খাবারের পরে", color: "green" },
  BEFORE_MEAL: { label: "খাবারের আগে", color: "orange" },
};

const UnmatchedMedicine = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [messageApi, contextHolder] = message.useMessage();

  // টাইপ থামার 500ms পরে সার্চ হবে
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = search.trim();
      if (next !== searchTerm) {
        setSearchTerm(next);
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [search, searchTerm]);

  const { data, currentData, isLoading, isFetching, error, refetch } = useGetAllUnMatchMedicineQuery({
    page,
    limit,
    ...(searchTerm && { searchTerm }),
  });

  const [deleteMedicine, { isLoading: isDeleting, originalArgs: deletingId }] =
    useDeleteUnMatchMedicineMutation();

  // baseQuery response আনর‍্যাপ করুক বা না করুক, দুটোতেই কাজ করবে
  const unwrapList = (res: any): MedicineList | undefined => (res?.meta ? res : res?.data);
  const list = unwrapList(data);
  const currentMeta = unwrapList(currentData)?.meta;

  // শেষ পেজের শেষ আইটেম ডিলিট হলে আগের পেজে যাবে
  useEffect(() => {
    if (!currentMeta) return;
    const lastPage = Math.max(currentMeta.totalPage, 1);
    if (page > lastPage) setPage(lastPage);
  }, [currentMeta, page]);

  const handleDelete = async (id: number) => {
    try {
      await deleteMedicine(id).unwrap();
      messageApi.success("ওষুধটি ডিলিট হয়েছে");
    } catch (err) {
      messageApi.error(String(getApiErrorMessage(err)));
    }
  };

  const columns: TableColumnsType<Medicine> = [
    {
      title: "Rx",
      width: 64,
      render: (_, __, index) => ((list?.meta.page ?? 1) - 1) * (list?.meta.limit ?? limit) + index + 1,
    },
    {
      title: "ওষুধের নাম",
      dataIndex: "medicineName",
      render: (name: string) => <Typography.Text strong>{name}</Typography.Text>,
    },
    { title: "মাত্রা", dataIndex: "frequency", render: (v) => v || "—" },
    { title: "মেয়াদ", dataIndex: "duration", render: (v) => v || "—" },
    {
      title: "খাওয়ার সময়",
      dataIndex: "mealTiming",
      render: (v: string | null) =>
        v ? <Tag color={MEAL_TIMING[v]?.color}>{MEAL_TIMING[v]?.label ?? v}</Tag> : "—",
    },
    {
      title: "অ্যাকশন",
      width: 110,
      align: "center",
      render: (_, record) => (
        <Popconfirm
          title="ডিলিট করতে চান?"
          description={`"${record.medicineName}" স্থায়ীভাবে মুছে যাবে।`}
          okText="হ্যাঁ, ডিলিট করুন"
          cancelText="ক্যান্সেল"
          okButtonProps={{ danger: true }}
          onConfirm={() => handleDelete(record.id)}
        >
          <Button
            danger
            type="text"
            aria-label={`${record.medicineName} ডিলিট করুন`}
            icon={<Trash2 size={18} />}
            loading={isDeleting && deletingId === record.id}
            disabled={isDeleting || isFetching}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <PageHeader title="অমিল ওষুধ" description="ডেটাবেসের সাথে যেসব ওষুধ মেলেনি।" />

      <Card>
        <Input
          allowClear
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ওষুধের নাম দিয়ে খুঁজুন"
          aria-label="ওষুধ খুঁজুন"
          prefix={<Search size={16} />}
          style={{ maxWidth: 320, marginBottom: 16 }}
        />

        {error ? (
          <Alert
            type="error"
            showIcon
            message="ডেটা লোড করা যায়নি"
            description={String(getApiErrorMessage(error))}
            action={<Button size="small" onClick={refetch}>আবার চেষ্টা করুন</Button>}
          />
        ) : (
          <Table<Medicine>
            rowKey="id"
            columns={columns}
            dataSource={list?.data ?? []}
            loading={isLoading || isFetching}
            scroll={{ x: 700 }}
            locale={{
              emptyText: (
                <Empty description={searchTerm ? "কিছু পাওয়া যায়নি" : "কোনো অমিল ওষুধ নেই"} />
              ),
            }}
            pagination={{
              current: page,
              pageSize: limit,
              total: list?.meta.total ?? 0,
              showSizeChanger: true,
              pageSizeOptions: [10, 20, 50, 100],
              showTotal: (total) => `মোট ${total}টি`,
              onChange: (nextPage, nextLimit) => {
                setPage(nextLimit === limit ? nextPage : 1);
                setLimit(nextLimit);
              },
            }}
          />
        )}
      </Card>
    </>
  );
};

export default UnmatchedMedicine;