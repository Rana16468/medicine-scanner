"use client";

import { useState, type ReactElement } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Select,
  Skeleton,
  Spin,
  Tag,
  theme,
} from "antd";
import {
  Droplets,
  FlaskConical,
  Layers,
  Leaf,
  Microscope,
  Pill,
  Sprout,
  TestTubes,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getApiErrorMessage } from "@/redux/api/error";
import { PageHeader } from "@/components/ui";
import {
  useGetAllMedicineListQuery,
  useGetUserGrowthQuery,
} from "@/redux/features/authApi";
import { useGetPrescriptionGrowthQuery } from "@/redux/features/prescriptionApi";

const MONTHS = [
  "জানু",
  "ফেব্রু",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টে",
  "অক্টো",
  "নভে",
  "ডিসে",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => ({
  value: CURRENT_YEAR - i,
  label: String(CURRENT_YEAR - i),
}));

type MedicineCounts = {
  allopathicCount: number;
  ayurvedicCount: number;
  herbalCount: number;
  unaniCount: number;
  homeopathicAndBiochemicCount: number;
  diagnosticTestCount: number;
  totalMedicineCount: number;
  totalWithDiagnosticsCount: number;
};

type Growth = {
  monthlyStats: { year: number; month: number; count: number }[];
  yearlyGrowth: number;
  year: number;
};

/** baseQuery response আনর‍্যাপ করুক বা না করুক, দুটোতেই কাজ করবে */
function unwrap<T>(res: unknown): T | undefined {
  const r = res as { data?: T } | undefined;
  return r?.data ?? (res as T | undefined);
}

const STATS: {
  key: keyof MedicineCounts;
  label: string;
  icon: LucideIcon;
  color: string;
  view?: string; // ক্লিক করলে যে view-তে যাবে, আপনার moduleConfigs অনুযায়ী বসান
}[] = [
  {
    key: "totalMedicineCount",
    label: "মোট ওষুধ",
    icon: Layers,
    color: "#1677ff",
  },
  {
    key: "totalWithDiagnosticsCount",
    label: "ডায়াগনস্টিকসহ মোট",
    icon: TestTubes,
    color: "#722ed1",
  },
  {
    key: "allopathicCount",
    label: "অ্যালোপ্যাথিক",
    icon: Pill,
    color: "#13a8a8",
  },
  { key: "unaniCount", label: "ইউনানী", icon: FlaskConical, color: "#d48806" },
  { key: "ayurvedicCount", label: "আয়ুর্বেদিক", icon: Leaf, color: "#389e0d" },
  {
    key: "homeopathicAndBiochemicCount",
    label: "হোমিও ও বায়োকেমিক",
    icon: Droplets,
    color: "#c41d7f",
  },
  { key: "herbalCount", label: "হারবাল", icon: Sprout, color: "#7cb305" },
  {
    key: "diagnosticTestCount",
    label: "ডায়াগনস্টিক টেস্ট",
    icon: Microscope,
    color: "#cf1322",
  },
];

function ErrorBox({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Alert
      type="error"
      showIcon
      message="ডেটা লোড করা যায়নি"
      description={String(getApiErrorMessage(error))}
      action={
        <Button size="small" onClick={onRetry}>
          আবার চেষ্টা করুন
        </Button>
      }
    />
  );
}

function GrowthCard({
  title,
  unit,
  data,
  year,
  onYearChange,
  loading,
  fetching,
  error,
  onRetry,
  children,
}: {
  title: string;
  unit: string;
  data?: Growth;
  year: number;
  onYearChange: (year: number) => void;
  loading: boolean;
  fetching: boolean;
  error?: unknown;
  onRetry: () => void;
  children: (rows: { month: string; count: number }[]) => ReactElement;
}) {
  const rows = (data?.monthlyStats ?? []).map((m) => ({
    month: MONTHS[m.month - 1],
    count: m.count,
  }));
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const growth = data?.yearlyGrowth ?? 0;
  const Trend = growth < 0 ? TrendingDown : TrendingUp;

  return (
    <Card
      title={title}
      style={{ height: "100%" }}
      extra={
        <Select
          aria-label={`${title}: সাল বাছাই`}
          value={year}
          options={YEAR_OPTIONS}
          onChange={onYearChange}
          style={{ width: 96 }}
        />
      }>
      {loading ? (
        <Skeleton active paragraph={{ rows: 7 }} />
      ) : error ? (
        <ErrorBox error={error} onRetry={onRetry} />
      ) : (
        <Spin spinning={fetching}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 16,
              minHeight: 36,
            }}>
            {data && (
              <>
                <strong style={{ fontSize: 28 }}>
                  {total.toLocaleString("en-US")}
                </strong>
                <span>{unit}</span>
                {total > 0 && (
                  <Tag
                    color={
                      growth > 0 ? "success" : growth < 0 ? "error" : "default"
                    }
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}>
                    <Trend size={14} />
                    বার্ষিক প্রবৃদ্ধি {growth}%
                  </Tag>
                )}
              </>
            )}
          </div>

          <div style={{ height: 280 }}>
            {total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                {children(rows)}
              </ResponsiveContainer>
            ) : (
              !fetching && <Empty description={`${year} সালের কোনো ডেটা নেই`} />
            )}
          </div>
        </Spin>
      )}
    </Card>
  );
}

export default function Overview({ go }: { go: (view: string) => void }) {
  const { token } = theme.useToken();
  const [userYear, setUserYear] = useState(CURRENT_YEAR);
  const [prescriptionYear, setPrescriptionYear] = useState(CURRENT_YEAR);

  const medicine = useGetAllMedicineListQuery({});
  const users = useGetUserGrowthQuery({ year: userYear });
  const prescriptions = useGetPrescriptionGrowthQuery({
    year: prescriptionYear,
  });

  const counts = unwrap<MedicineCounts>(medicine.data);

  const axis = {
    tick: { fill: token.colorTextSecondary, fontSize: 12 },
    axisLine: false,
    tickLine: false,
  };
  const tooltipStyle = {
    background: token.colorBgElevated,
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: token.borderRadius,
  };

  return (
    <>
      <PageHeader
        title="ওভারভিউ"
        description="ডেটাবেসে এখন কী পরিমাণ তথ্য আছে।"
      />

      {medicine.error ? (
        <ErrorBox error={medicine.error} onRetry={medicine.refetch} />
      ) : (
        <Row gutter={[16, 16]}>
          {STATS.map(({ key, label, icon: Icon, color, view }) => (
            <Col key={key} xs={24} sm={12} xl={6}>
              <Card
                hoverable={!!view}
                onClick={view ? () => go(view) : undefined}
                style={{ height: "100%" }}>
                <Skeleton
                  loading={medicine.isLoading}
                  active
                  avatar
                  paragraph={{ rows: 1 }}
                  title={false}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span
                      style={{
                        display: "grid",
                        placeItems: "center",
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: 12,
                        color,
                        background: `${color}1a`,
                      }}>
                      <Icon size={24} />
                    </span>
                    <div>
                      <div style={{ color: token.colorTextSecondary }}>
                        {label}
                      </div>
                      <strong style={{ fontSize: 24 }}>
                        {counts?.[key]?.toLocaleString("en-US") ?? "—"}
                      </strong>
                    </div>
                  </div>
                </Skeleton>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={12}>
          <GrowthCard
            title="ইউজার প্রবৃদ্ধি"
            unit="জন নতুন ইউজার"
            data={unwrap<Growth>(users.currentData)}
            year={userYear}
            onYearChange={setUserYear}
            loading={users.isLoading}
            fetching={users.isFetching}
            error={users.error}
            onRetry={users.refetch}>
            {(rows) => (
              <AreaChart
                data={rows}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={token.colorBorderSecondary}
                />
                <XAxis dataKey="month" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <ChartTooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="ইউজার"
                  stroke="#1677ff"
                  strokeWidth={2.5}
                  fill="#1677ff"
                  fillOpacity={0.15}
                />
              </AreaChart>
            )}
          </GrowthCard>
        </Col>

        <Col xs={24} xl={12}>
          <GrowthCard
            title="প্রেসক্রিপশন প্রবৃদ্ধি"
            unit="টি প্রেসক্রিপশন"
            data={unwrap<Growth>(prescriptions.currentData)}
            year={prescriptionYear}
            onYearChange={setPrescriptionYear}
            loading={prescriptions.isLoading}
            fetching={prescriptions.isFetching}
            error={prescriptions.error}
            onRetry={prescriptions.refetch}>
            {(rows) => (
              <BarChart
                data={rows}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={token.colorBorderSecondary}
                />
                <XAxis dataKey="month" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <ChartTooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: token.colorFillTertiary }}
                />
                <Bar
                  dataKey="count"
                  name="প্রেসক্রিপশন"
                  fill="#13a8a8"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            )}
          </GrowthCard>
        </Col>
      </Row>
    </>
  );
}
