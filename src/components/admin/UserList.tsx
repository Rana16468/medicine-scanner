"use client";

import { useEffect, useState } from "react";
import { App, Avatar, Button, Flex, Input, Select, Table, Tag, Typography } from "antd";
import type { TableProps } from "antd";
import { DeleteOutlined, ReloadOutlined, UserOutlined } from "@ant-design/icons";
import { useGetAllUserListQuery } from "@/redux/features/authApi";
import { ErrorState, PageHeader } from "@/components/ui";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  os: string | null;
  browser: string | null;
  device: string | null;
  isVerify: boolean;
  photo: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ব্যাকএন্ডের enum অনুযায়ী ভ্যালুগুলো মিলিয়ে নিন
const ROLE_OPTIONS = ["ADMIN", "STUDENT"].map((v) => ({ label: v, value: v }));
const STATUS_OPTIONS = ["ACTIVE", "BLOCKED"].map((v) => ({ label: v, value: v }));

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

// কখনো পুরো user-agent স্ট্রিং আসে, তাই শুধু ব্রাউজারের নাম দেখানো হচ্ছে
const browserName = (value: string | null) => {
  if (!value) return "-";
  if (!value.startsWith("Mozilla/")) return value;
  if (value.includes("Edg/")) return "Edge";
  if (value.includes("OPR/")) return "Opera";
  if (value.includes("Firefox/")) return "Firefox";
  if (value.includes("Chrome/")) return "Chrome";
  if (value.includes("Safari/")) return "Safari";
  return "Unknown";
};

export default function UserList() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [role, setRole] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // টাইপ থামার ৫০০ms পরে সার্চ হবে
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(search.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const { modal, message } = App.useApp();
  const { data, error, isFetching, refetch } = useGetAllUserListQuery(
    {
      page,
      limit,
      sortBy,
      sortOrder,
      ...(searchTerm && { searchTerm }),
      ...(role && { role }),
      ...(status && { status }),
    },
  );

  const users: User[] = data?.data?.data ?? [];
  const total: number = data?.data?.meta?.total ?? 0;

  // The backend has no user-delete endpoint in this project yet; connect it here.
  const handleDelete = (user: User) =>
    modal.confirm({
      title: `"${user.name}" ডিলিট করবেন?`,
      content: "ডিলিট করলে এটা আর ফেরত আনা যাবে না।",
      okText: "হ্যাঁ, ডিলিট করুন",
      cancelText: "বাতিল",
      okButtonProps: { danger: true },
      centered: true,
      onOk: () => void message.warning("ইউজার ডিলিট API এখনো যুক্ত নেই, তাই কিছু ডিলিট হয়নি।"),
    });

  const handleReset = () => {
    setSearch("");
    setSearchTerm("");
    setRole(undefined);
    setStatus(undefined);
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const orderOf = (key: string) =>
    sortBy === key ? (sortOrder === "asc" ? ("ascend" as const) : ("descend" as const)) : null;

  const columns: TableProps<User>["columns"] = [
    {
      title: "#",
      width: 60,
      render: (_, __, index) => (page - 1) * limit + index + 1,
    },
    {
      title: "Name",
      dataIndex: "name",
      sorter: true,
      sortOrder: orderOf("name"),
      render: (name: string, user) => (
        <Flex align="center" gap={10}>
          <Avatar src={user.photo || undefined} icon={<UserOutlined />} />
          <Typography.Text strong>{name}</Typography.Text>
        </Flex>
      ),
    },
    { title: "Email", dataIndex: "email", sorter: true, sortOrder: orderOf("email") },
    {
      title: "Role",
      dataIndex: "role",
      render: (value: string) => <Tag color={value === "ADMIN" ? "blue" : "purple"}>{value}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (value: string) => <Tag color={value === "ACTIVE" ? "green" : "red"}>{value}</Tag>,
    },
    {
      title: "Verified",
      dataIndex: "isVerify",
      render: (value: boolean) => <Tag color={value ? "green" : "orange"}>{value ? "Yes" : "No"}</Tag>,
    },
    { title: "Device", dataIndex: "device", render: (value: string | null) => value || "-" },
    { title: "OS", dataIndex: "os", render: (value: string | null) => value || "-" },
    { title: "Browser", dataIndex: "browser", render: browserName },
    {
      title: "Created",
      dataIndex: "createdAt",
      sorter: true,
      sortOrder: orderOf("createdAt"),
      render: formatDate,
    },
    {
      title: "Updated",
      dataIndex: "updatedAt",
      sorter: true,
      sortOrder: orderOf("updatedAt"),
      render: formatDate,
    },
    {
      title: "Action",
      fixed: "right",
      width: 90,
      render: (_, user) => (
        <Button danger icon={<DeleteOutlined />} aria-label={`Delete ${user.name}`} onClick={() => handleDelete(user)} />
      ),
    },
  ];

  const handleTableChange: TableProps<User>["onChange"] = (pagination, _, sorter, extra) => {
    if (extra.action === "sort") {
      const current = Array.isArray(sorter) ? sorter[0] : sorter;
      setSortBy(current.order ? String(current.field) : "createdAt");
      setSortOrder(current.order === "ascend" ? "asc" : "desc");
      setPage(1);
      return;
    }
    const nextLimit = pagination.pageSize ?? limit;
    setPage(nextLimit !== limit ? 1 : pagination.current ?? 1);
    setLimit(nextLimit);
  };

  return (
    <>
      <PageHeader title="ইউজার ও অ্যাডমিন" description="অ্যাকাউন্টের ভূমিকা, অবস্থা ও ডিভাইসের তথ্য।" />
      <Flex wrap gap={12} style={{ marginBottom: 16 }}>
        <Input.Search
          allowClear
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 320 }}
        />
        <Select
          allowClear
          placeholder="Role"
          options={ROLE_OPTIONS}
          value={role}
          onChange={(value) => {
            setRole(value);
            setPage(1);
          }}
          style={{ width: 150 }}
        />
        <Select
          allowClear
          placeholder="Status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          style={{ width: 150 }}
        />
        <Button icon={<ReloadOutlined />} onClick={handleReset}>
          Reset
        </Button>
      </Flex>

      {error && <ErrorState error={error} onRetry={refetch} />}

      <Table<User>
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={isFetching}
        scroll={{ x: "max-content" }}
        onChange={handleTableChange}
        pagination={{
          current: page,
          pageSize: limit,
          total,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          showTotal: (count, range) => `${range[0]}-${range[1]} of ${count}`,
        }}
      />
    </>
  );
}
