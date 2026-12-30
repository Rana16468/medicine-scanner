"use client";
import { Card, Tag } from "antd";
import type { CatalogRecord } from "@/redux/features/catalogApi";
import { bn } from "@/lib/format";
import AskAi from "./AskAi";
import { recordCompany, recordGeneric, recordName } from "./useCatalog";
import type { CategoryKey } from "./config";

export default function RecordCard({ record, category }: { record: CatalogRecord; category: CategoryKey }) {
  const isTest = category === "diagnostic";
  const name = recordName(record);
  const generic = recordGeneric(record);
  const extra = record as { sampleOrModality?: string; fastingRequired?: boolean; approxPrivatePriceBdt?: number | null; descriptionBn?: string; category?: { name?: string } | string };
  const tag = isTest ? (typeof extra.category === "object" ? extra.category?.name : extra.category) : record.dosageForm;
  const price = isTest ? extra.approxPrivatePriceBdt : record.retailPriceTk;

  return (
    <Card className="record" size="small">
      <div className="record-top">
        <h3>{name}</h3>
        {tag && <Tag>{tag}</Tag>}
      </div>
      {isTest ? <p>{record.nameBn}</p> : <p>{[generic, record.strength].filter(Boolean).join(" · ")}</p>}
      {isTest ? (
        <>
          <p className="muted clamp">{extra.descriptionBn}</p>
          <p className="muted">
            {extra.sampleOrModality}
            {extra.fastingRequired && <Tag color="orange">খালি পেটে</Tag>}
          </p>
        </>
      ) : (
        <p className="muted">{recordCompany(record)}</p>
      )}
      <div className="record-foot">
        {price ? <strong>{isTest ? "আনুমানিক " : ""}৳{bn(price)}</strong> : <span />}
        {!isTest && <AskAi name={name} detail={[generic, record.strength].filter(Boolean).join(", ")} />}
      </div>
    </Card>
  );
}
