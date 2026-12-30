"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Input, Modal, Skeleton } from "antd";
import { Camera, Stethoscope } from "lucide-react";

import { categories } from "@/components/catalog/config";
import LiveCamera from "@/components/catalog/LiveCamera";
import { bn } from "@/lib/format";
import { getApiErrorMessage } from "@/redux/api/error";
import { useGetAllMedicineListQuery } from "@/redux/features/authApi";

type Counts = {
  allopathicCount: number;
  ayurvedicCount: number;
  herbalCount: number;
  unaniCount: number;
  homeopathicAndBiochemicCount: number;
  diagnosticTestCount: number;
  totalMedicineCount: number;
  totalWithDiagnosticsCount: number;
};

// category key-এর অংশ মিলিয়ে কোন count দেখাবে
const COUNT_KEYS: [RegExp, keyof Counts][] = [
  [/allo/i, "allopathicCount"],
  [/ayur/i, "ayurvedicCount"],
  [/herb/i, "herbalCount"],
  [/unani/i, "unaniCount"],
  [/homeo/i, "homeopathicAndBiochemicCount"],
  [/diag|test/i, "diagnosticTestCount"],
];

const formatCount = (n: number) => bn(n.toLocaleString("en-US"));

function CategoryTile({
  item,
  total,
  loading,
}: {
  item: (typeof categories)[number];
  total?: number;
  loading: boolean;
}) {
  return (
    <Link
      href={`/medicines?type=${item.key}`}
      className="tile"
      style={{ "--cat": item.color } as React.CSSProperties}>
      <h3>{item.label}</h3>
      <p>
        {item.about} {item.use}
      </p>
      <strong>
        {loading ? (
          <Skeleton.Button active size="small" />
        ) : total === undefined ? (
          "দেখুন"
        ) : (
          `${formatCount(total)} টি রেকর্ড`
        )}
      </strong>
    </Link>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [camera, setCamera] = useState(false);
  const { data, isLoading, error, refetch } = useGetAllMedicineListQuery({});

  // baseQuery response আনর‍্যাপ করুক বা না করুক, দুটোতেই কাজ করবে
  const res = data as any;
  const counts: Counts | undefined = res?.data ?? res;

  return (
    <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
          <h1>ওষুধ খুঁজুন, চিনুন, নিশ্চিত হোন</h1>
          <p>
            ব্র্যান্ডের নাম লিখুন অথবা ক্যামেরায় প্যাকেট ধরুন। পাঁচ পদ্ধতির ওষুধ আর
            ডায়াগনস্টিক টেস্ট এক জায়গায়।
          </p>
          {counts?.totalMedicineCount !== undefined && (
            <p>
              <strong>{formatCount(counts.totalMedicineCount)}</strong> টি ওষুধ
              ও <strong>{formatCount(counts.diagnosticTestCount)}</strong> টি
              ডায়াগনস্টিক টেস্টের তথ্য
            </p>
          )}
          <Input.Search
            size="large"
            enterButton="খুঁজুন"
            placeholder="ওষুধের নাম লিখুন"
            aria-label="ওষুধ খুঁজুন"
            onSearch={(q) =>
              router.push(`/medicines?q=${encodeURIComponent(q.trim())}`)
            }
          />
          <div className="row">
            <Button ghost size="large" icon={<Camera size={17} />} onClick={() => setCamera(true)}>
              ক্যামেরা দিয়ে খুঁজুন
            </Button>
            <Link href="/prescription">
              <Button ghost size="large" icon={<Stethoscope size={17} />}>
                ডাক্তার পোর্টাল
              </Button>
            </Link>
          </div>
          </div>
          <div className="strip" aria-hidden>
            <div className="strip-pills">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
            <b>Napa Extend</b>
            <small>Paracetamol 665 mg</small>
            <span className="strip-scan" />
          </div>
        </div>
      </section>
      <Modal title="ক্যামেরায় ওষুধের নাম ধরুন" open={camera} onCancel={() => setCamera(false)} footer={null} destroyOnClose>
        <LiveCamera onPick={(t) => { setCamera(false); router.push(`/medicines?q=${encodeURIComponent(t)}`); }} />
      </Modal>

      <section className="wrap section">
        <h2>কোন তথ্য কেন দেখবেন</h2>
        {error && (
          <Alert
            type="error"
            showIcon
            message="রেকর্ডের সংখ্যা লোড করা যায়নি"
            description={String(getApiErrorMessage(error))}
            action={
              <Button size="small" onClick={refetch}>
                আবার চেষ্টা করুন
              </Button>
            }
            style={{ marginBottom: 16 }}
          />
        )}
        <div className="tile-grid">
          {categories.map((c) => {
            const countKey = COUNT_KEYS.find(([pattern]) =>
              pattern.test(c.key),
            )?.[1];
            return (
              <CategoryTile
                key={c.key}
                item={c}
                loading={isLoading}
                total={countKey ? counts?.[countKey] : undefined}
              />
            );
          })}
        </div>
        <p className="disclaimer">
          এই তথ্য শুধু জানার জন্য। ওষুধ সেবনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ
          নিন।
        </p>
      </section>
    </main>
  );
}
