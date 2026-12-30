"use client";
import { useState } from "react";
import { App, Button, Card, Input, Pagination, Segmented } from "antd";
import { Plus, Search } from "lucide-react";
import type { CatalogRecord } from "@/redux/features/catalogApi";
import { useDebounce } from "@/lib/useDebounce";
import { EmptyState, ErrorState, Loader } from "@/components/ui";
import { categories, type CategoryKey } from "@/components/catalog/config";
import { recordCompany, recordGeneric, recordName, useCatalog } from "@/components/catalog/useCatalog";

interface Props {
  category: CategoryKey;
  onCategoryChange: (c: CategoryKey) => void;
  onAdd: (record: CatalogRecord) => void;
  onAddManual: (name: string) => "added" | "duplicate" | "empty";
}

export default function SearchPanel({ category, onCategoryChange, onAdd, onAddManual }: Props) {
  const { message } = App.useApp();
  const [input, setInput] = useState("");
  const [page, setPage] = useState(1);
  const searchTerm = useDebounce(input.trim());
  const isTest = category === "diagnostic";
  const { records, total, loading, error, refetch } = useCatalog(category, {
    page, limit: 12, searchTerm, sortBy: isTest ? "nameEn" : "brandName", sortOrder: "asc",
  });

  const addManual = () => {
    const result = onAddManual(input);
    if (result === "duplicate") return void message.warning("এটি আগেই যোগ করা হয়েছে।");
    if (result === "added") setInput("");
  };

  return (
    <Card title="ওষুধ ও টেস্ট যোগ করুন" className="search-card">
      <Segmented className="seg-scroll" value={category}
        options={categories.map((c) => ({ value: c.key, label: c.label }))}
        onChange={(v) => { onCategoryChange(v as CategoryKey); setPage(1); }} />
      <Input size="large" allowClear prefix={<Search size={16} />} value={input} aria-label="সার্চ"
        placeholder={isTest ? "টেস্ট খুঁজুন" : "ওষুধ খুঁজুন"} onChange={(e) => { setInput(e.target.value); setPage(1); }} />
      {error ? <ErrorState error={error} onRetry={refetch} />
        : loading ? <Loader label="খোঁজা হচ্ছে…" />
        : records.length === 0 ? (
          <EmptyState title="তালিকায় পাওয়া যায়নি">
            {input.trim() && <Button type="primary" icon={<Plus size={14} />} onClick={addManual}>“{input.trim()}” হাতে যোগ করুন</Button>}
          </EmptyState>
        ) : (
          <ul className="results">
            {records.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => { onAdd(r); message.success(`${recordName(r)} যোগ হয়েছে`); }}>
                  <span>
                    <strong>{recordName(r)} {r.strength}</strong>
                    <small>{[recordGeneric(r), r.dosageForm, recordCompany(r), r.nameBn].filter(Boolean).join(" · ")}</small>
                  </span>
                  <Plus size={18} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      {input.trim() && !loading && !error && records.length > 0 && (
        <Button block type="dashed" icon={<Plus size={14} />} onClick={addManual}>“{input.trim()}” হাতে যোগ করুন</Button>
      )}
      {!!total && total > 12 && <Pagination className="pager" size="small" simple current={page} pageSize={12} total={total} onChange={setPage} />}
    </Card>
  );
}
