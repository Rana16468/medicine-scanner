"use client";
import { useEffect, useState } from "react";
import { Input, Pagination, Select, Skeleton, Card } from "antd";
import { Search } from "lucide-react";
import { useDebounce } from "@/lib/useDebounce";
import { bn } from "@/lib/format";
import { EmptyState, ErrorState } from "@/components/ui";
import { categories, categoryOf, type CategoryKey } from "./config";
import { useCatalog } from "./useCatalog";
import RecordCard from "./RecordCard";

const forms = ["Tablet", "Capsule", "Syrup", "Powder", "Oil"];

export default function CatalogExplorer() {
  const [category, setCategory] = useState<CategoryKey>("allopathic");
  const [input, setInput] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [form, setForm] = useState<string>();
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const searchTerm = useDebounce(input.trim());
  const info = categoryOf(category);
  const isTest = category === "diagnostic";

  // Read ?type= and ?q= once, so links from the home page land on the right tab.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCategory(categoryOf(params.get("type")).key);
    setInput(params.get("q") ?? "");
  }, []);

  const { records, total, loading, error, refetch } = useCatalog(category, {
    page,
    limit,
    searchTerm,
    sortBy: isTest ? "nameEn" : "brandName",
    sortOrder: order,
    ...(form && !isTest ? { dosageForm: form } : {}),
  });

  const select = (key: CategoryKey) => {
    setCategory(key);
    setPage(1);
    setForm(undefined);
    window.history.replaceState(null, "", `/medicines?type=${key}`);
  };

  return (
    <div className="wrap section">
      <div className="cat-tabs" role="tablist" aria-label="ক্যাটাগরি">
        {categories.map((c) => (
          <button key={c.key} role="tab" aria-selected={c.key === category} style={{ "--cat": c.color } as React.CSSProperties} onClick={() => select(c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      <section className="cat-intro" style={{ "--cat": info.color } as React.CSSProperties}>
        <div>
          <h1>{info.label}</h1>
          <p>{info.about} {info.use}</p>
        </div>
        <strong>{total === undefined ? "—" : bn(total.toLocaleString("en-US"))}<small>{searchTerm || form ? "মিল পাওয়া গেছে" : "টি রেকর্ড"}</small></strong>
      </section>

      <div className="toolbar">
        <Input size="large" allowClear prefix={<Search size={16} />} value={input} aria-label="খুঁজুন"
          placeholder={isTest ? "টেস্টের নাম লিখুন" : "ব্র্যান্ড বা ওষুধের নাম লিখুন"}
          onChange={(e) => { setInput(e.target.value); setPage(1); }} />
        {!isTest && (
          <Select size="large" allowClear placeholder="সব ধরন" value={form} style={{ width: 160 }}
            options={forms.map((value) => ({ value }))} onChange={(v) => { setForm(v); setPage(1); }} />
        )}
        <Select size="large" value={order} style={{ width: 140 }} onChange={(v) => { setOrder(v); setPage(1); }}
          options={[{ value: "asc", label: "A → Z" }, { value: "desc", label: "Z → A" }]} />
      </div>

      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : loading ? (
        <div className="card-grid">{Array.from({ length: 8 }, (_, i) => <Card key={i} size="small"><Skeleton active paragraph={{ rows: 3 }} /></Card>)}</div>
      ) : records.length === 0 ? (
        <EmptyState title="কিছু পাওয়া যায়নি। অন্য বানানে বা অন্য ক্যাটাগরিতে খুঁজুন।" />
      ) : (
        <div className="card-grid">{records.map((r) => <RecordCard key={r.id} record={r} category={category} />)}</div>
      )}

      {!!total && total > limit && (
        <Pagination className="pager" current={page} pageSize={limit} total={total} showSizeChanger pageSizeOptions={[12, 24, 48]}
          onChange={(p, size) => { setPage(p); setLimit(size); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
      )}
      <p className="disclaimer">এই তথ্য শুধু জানার জন্য। ওষুধ সেবনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।</p>
    </div>
  );
}
