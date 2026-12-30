"use client";
import { useState } from "react";
import { App, Button, Checkbox, Descriptions, Drawer, Form, Input, InputNumber, Modal, Segmented, Select, Space, Table, Tooltip } from "antd";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import {
  useCreateAdminRecordsMutation, useDeleteAdminRecordMutation, useGetAdminRecordsQuery,
  useLazyGetAdminRecordByIdQuery, useUpdateAdminRecordMutation, type AdminModule, type AdminRecord,
} from "@/redux/features/adminApi";
import { getApiErrorMessage } from "@/redux/api/error";
import { EmptyState, ErrorState, PageHeader, useConfirmDelete } from "@/components/ui";
import { getModuleConfig, moduleConfigs, toFormValues, type AdminField } from "./adminConfig";

type Values = Record<string, unknown>;

const label = (key: string) => key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

const display = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return (value as { name?: string }).name ?? JSON.stringify(value);
  return String(value);
};

const parsePayload = (fields: AdminField[], values: Values) => {
  const payload: Values = {};
  fields.forEach(({ key, type }) => {
    const value = values[key];
    if (value === undefined || value === null || value === "") return;
    if (type === "number") payload[key] = Number(value);
    else if (type === "range" && Array.isArray(value)) {
      const [min, max] = value;
      if (min != null && max != null) payload[key] = [Number(min), Number(max)];
    } else payload[key] = value;
  });
  return payload;
};

function Field({ field }: { field: AdminField }) {
  const rules = field.required ? [{ required: true, whitespace: field.type === "text", message: `${field.label} is required` }] : undefined;
  if (field.type === "boolean")
    return <Form.Item name={field.key} valuePropName="checked"><Checkbox>{field.label}</Checkbox></Form.Item>;
  if (field.type === "range")
    return (
      <Form.Item label={field.label}>
        <Space.Compact>
          <Form.Item noStyle name={[field.key, 0]}><InputNumber placeholder="Minimum" min={0} /></Form.Item>
          <Form.Item noStyle name={[field.key, 1]}><InputNumber placeholder="Maximum" min={0} /></Form.Item>
        </Space.Compact>
      </Form.Item>
    );
  return (
    <Form.Item name={field.key} label={field.label} rules={rules}>
      {field.type === "select" ? <Select allowClear options={field.options?.map((value) => ({ value }))} />
        : field.type === "number" ? <InputNumber min={0} style={{ width: "100%" }} />
        : <Input />}
    </Form.Item>
  );
}

export default function CatalogAdmin() {
  const { message } = App.useApp();
  const confirmDelete = useConfirmDelete();
  const [module, setModule] = useState<AdminModule>("allopathic-medicine");
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [editor, setEditor] = useState<{ id: number | null; values: Values } | null>(null);
  const [details, setDetails] = useState<AdminRecord | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const config = getModuleConfig(module);

  const query = useGetAdminRecordsQuery({ module, page, limit: 20, searchTerm, sortBy: "id", sortOrder: "desc" });
  const [create, createState] = useCreateAdminRecordsMutation();
  const [update, updateState] = useUpdateAdminRecordMutation();
  const [remove] = useDeleteAdminRecordMutation();
  const [getById] = useLazyGetAdminRecordByIdQuery();

  const load = async (id: number, then: (record: AdminRecord) => void) => {
    setBusyId(id);
    try {
      then((await getById({ module, id }).unwrap()).data);
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const submit = async (values: Values) => {
    const body = parsePayload(config.fields, values);
    try {
      const result = editor?.id != null
        ? await update({ module, id: editor.id, body }).unwrap()
        : await create({ module, body: module === "diagnostic-test" ? body : [body] }).unwrap();
      message.success(result.message || "Record saved.");
      setEditor(null);
    } catch (error) {
      message.error(getApiErrorMessage(error));
    }
  };

  const askDelete = (record: AdminRecord) =>
    confirmDelete({
      name: String(record.brandName || record.nameEn || `#${record.id}`),
      onConfirm: async () => {
        await remove({ module, id: record.id }).unwrap();
        if (query.data?.data.length === 1 && page > 1) setPage(page - 1);
      },
    });

  return (
    <>
      <PageHeader title={config.label} description="ক্যাটালগের রেকর্ড খুঁজুন, যোগ করুন, সম্পাদনা বা ডিলিট করুন।"
        extra={<Button type="primary" icon={<Plus size={15} />} onClick={() => setEditor({ id: null, values: {} })}>নতুন রেকর্ড</Button>} />
      <Segmented className="seg-scroll" value={module}
        options={moduleConfigs.map((m) => ({ value: m.module, label: m.shortLabel }))}
        onChange={(v) => { setModule(v as AdminModule); setPage(1); setSearchTerm(""); }} />
      <Input.Search key={module} className="table-search" allowClear enterButton="খুঁজুন" placeholder={`Search ${config.label.toLowerCase()}`}
        onSearch={(v) => { setSearchTerm(v.trim()); setPage(1); }} />

      {query.isError ? <ErrorState error={query.error} onRetry={query.refetch} /> : (
        <Table<AdminRecord>
          rowKey="id"
          loading={query.isFetching}
          dataSource={query.data?.data ?? []}
          scroll={{ x: "max-content" }}
          locale={{ emptyText: <EmptyState title="কোনো রেকর্ড নেই" /> }}
          columns={[
            { title: "ID", dataIndex: "id", width: 80 },
            ...config.tableFields.map((key) => ({ title: label(key), dataIndex: key, key, render: display })),
            {
              title: "Actions", key: "actions", fixed: "right" as const, width: 140,
              render: (_: unknown, record: AdminRecord) => (
                <Space size={4}>
                  <Tooltip title="দেখুন"><Button aria-label="দেখুন" icon={<Eye size={14} />} loading={busyId === record.id} onClick={() => load(record.id, setDetails)} /></Tooltip>
                  <Tooltip title="সম্পাদনা"><Button aria-label="সম্পাদনা" icon={<Pencil size={14} />} onClick={() => load(record.id, (r) => setEditor({ id: record.id, values: toFormValues(module, r) }))} /></Tooltip>
                  <Tooltip title="ডিলিট"><Button aria-label="ডিলিট" danger icon={<Trash2 size={14} />} onClick={() => askDelete(record)} /></Tooltip>
                </Space>
              ),
            },
          ]}
          pagination={{ current: page, pageSize: 20, total: query.data?.meta?.total ?? 0, onChange: setPage, showSizeChanger: false, showTotal: (t) => `${t} records` }}
        />
      )}

      <Modal open={!!editor} title={`${editor?.id != null ? "Edit" : "Add"}: ${config.label}`} footer={null} destroyOnClose onCancel={() => setEditor(null)}>
        {editor && (
          <Form layout="vertical" initialValues={editor.values} onFinish={submit}>
            {config.fields.map((f) => <Field key={f.key} field={f} />)}
            <Button block type="primary" htmlType="submit" loading={createState.isLoading || updateState.isLoading}>সেভ করুন</Button>
          </Form>
        )}
        
      </Modal>
      <Drawer open={!!details} onClose={() => setDetails(null)} title={`${config.label} #${details?.id ?? ""}`} width={460}>
        <Descriptions column={1} bordered size="small"
          items={Object.entries(details ?? {}).map(([key, value]) => ({ key, label: label(key), children: display(value) }))} />
      </Drawer>
    </>
  );
}
