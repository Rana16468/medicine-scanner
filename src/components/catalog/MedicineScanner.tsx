"use client";
import { useState } from "react";
import { Alert, Card, Input, Select } from "antd";
import LiveCamera from "./LiveCamera";
import { useDebounce } from "@/lib/useDebounce";
import { EmptyState, ErrorState, Loader, PageHeader } from "@/components/ui";
import { categories, type CategoryKey } from "./config";
import { useCatalog } from "./useCatalog";
import RecordCard from "./RecordCard";

export default function MedicineScanner() {
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState<CategoryKey>("allopathic");
  const searchTerm = useDebounce(term.trim());

  return (
    <div className="wrap section">
      <PageHeader title="ওষুধ স্ক্যান করুন" description="ক্যামেরায় প্যাকেটের নাম জুম করে ধরুন। নামটি পড়ে ডেটাবেসে খোঁজা হবে। কোনো ছবি আপলোড হয় না।" />
      <Card>
        <LiveCamera autoPick onPick={setTerm} />
        <div className="toolbar">
          <Input size="large" value={term} allowClear placeholder="ওষুধের নাম" aria-label="ওষুধের নাম" onChange={(e) => setTerm(e.target.value)} />
          <Select size="large" value={category} style={{ width: 210 }} onChange={setCategory}
            options={categories.filter((c) => c.key !== "diagnostic").map((c) => ({ value: c.key, label: c.label }))} />
        </div>
      </Card>
      {searchTerm.length >= 3 && <Matches term={searchTerm} category={category} />}
    </div>
  );
}

function Matches({ term, category }: { term: string; category: CategoryKey }) {
  const { records, loading, error, refetch } = useCatalog(category, { page: 1, limit: 12, searchTerm: term });
  return (
    <section className="section-tight">
      <Alert type="info" showIcon message="স্ক্যানে ভুল হতে পারে। ওষুধ খাওয়ার আগে প্যাকেটের নাম ও শক্তি ফার্মাসিস্ট বা ডাক্তারের সাথে মিলিয়ে নিন।" />
      {error ? <ErrorState error={error} onRetry={refetch} />
        : loading ? <Loader label="খোঁজা হচ্ছে…" />
        : records.length ? <div className="card-grid">{records.map((r) => <RecordCard key={r.id} record={r} category={category} />)}</div>
        : <EmptyState title={`"${term}" নামে কিছু পাওয়া যায়নি`} />}
    </section>
  );
}
