"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  message,
  Popconfirm,
  Table,
  Tag,
  Typography,
} from "antd";
import type { TableColumnsType } from "antd";
import { Search, Trash2 } from "lucide-react";

import { getApiErrorMessage } from "@/redux/api/error";
import { PageHeader } from "@/components/ui";
import {
  useDeleteUnMatchTestMutation,
  useGetAllUnmatchTestQuery,
} from "@/redux/features/prescriptionApi";

type UnmatchedTestItem = {
  id: number;
  testName: string;
  prescriptionId: number;
};

type TestList = {
  data: UnmatchedTestItem[];
  meta: { page: number; limit: number; total: number; totalPage: number };
};

const Unmatchedtest = () => {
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

  const { data, currentData, isLoading, isFetching, error, refetch } =
    useGetAllUnmatchTestQuery({
      page,
      limit,
      ...(searchTerm && { searchTerm }),
    });

  const [deleteTest, { isLoading: isDeleting, originalArgs: deletingId }] =
    useDeleteUnMatchTestMutation();

  // baseQuery response আনর‍্যাপ করুক বা না করুক, দুটোতেই কাজ করবে
  const unwrapList = (res: any): TestList | undefined =>
    res?.meta ? res : res?.data;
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
      await deleteTest(id).unwrap();
      messageApi.success("টেস্টটি ডিলিট হয়েছে");
    } catch (err) {
      messageApi.error(String(getApiErrorMessage(err)));
    }
  };

  const columns: TableColumnsType<UnmatchedTestItem> = [
    {
      title: "Rx",
      width: 64,
      render: (_, __, index) =>
        ((list?.meta.page ?? 1) - 1) * (list?.meta.limit ?? limit) + index + 1,
    },
    {
      title: "টেস্টের নাম",
      dataIndex: "testName",
      render: (name: string) => (
        <Typography.Text strong>{name}</Typography.Text>
      ),
    },
    {
      title: "প্রেসক্রিপশন আইডি",
      dataIndex: "prescriptionId",
      width: 180,
      render: (id: number) => <Tag color="blue">{id}</Tag>,
    },
    {
      title: "অ্যাকশন",
      width: 110,
      align: "center",
      render: (_, record) => (
        <Popconfirm
          title="ডিলিট করতে চান?"
          description={`"${record.testName}" স্থায়ীভাবে মুছে যাবে।`}
          okText="হ্যাঁ, ডিলিট করুন"
          cancelText="ক্যান্সেল"
          okButtonProps={{ danger: true }}
          onConfirm={() => handleDelete(record.id)}>
          <Button
            danger
            type="text"
            aria-label={`${record.testName} ডিলিট করুন`}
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
      <PageHeader
        title="অমিল টেস্ট"
        description="ডেটাবেসের সাথে যেসব টেস্ট মেলেনি।"
      />

      <Card>
        <Input
          allowClear
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="টেস্টের নাম দিয়ে খুঁজুন"
          aria-label="টেস্ট খুঁজুন"
          prefix={<Search size={16} />}
          style={{ maxWidth: 320, marginBottom: 16 }}
        />

        {error ? (
          <Alert
            type="error"
            showIcon
            message="ডেটা লোড করা যায়নি"
            description={String(getApiErrorMessage(error))}
            action={
              <Button size="small" onClick={refetch}>
                আবার চেষ্টা করুন
              </Button>
            }
          />
        ) : (
          <Table<UnmatchedTestItem>
            rowKey="id"
            columns={columns}
            dataSource={list?.data ?? []}
            loading={isLoading || isFetching}
            scroll={{ x: 600 }}
            locale={{
              emptyText: (
                <Empty
                  description={
                    searchTerm ? "কিছু পাওয়া যায়নি" : "কোনো অমিল টেস্ট নেই"
                  }
                />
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

export default Unmatchedtest;
