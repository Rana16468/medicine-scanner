import { useFindByAllAllopathicQuery } from "@/redux/features/ayurvedicMedicineApi";
import { useFindByAllAyurvedicQuery } from "@/redux/features/ayurvedicApi";
import { useFindByAllHerbalQuery } from "@/redux/features/herbalApi";
import { useFindByAllHomeopathicbiochemicQuery } from "@/redux/features/homeopathicbiochemicApi";
import { useFindByAllUnaniQuery } from "@/redux/features/unaniApi";
import { useFindByAllDiagnosticQuery } from "@/redux/features/diagnosticApi";
import type { CatalogRecord } from "@/redux/features/catalogApi";
import type { CategoryKey } from "./config";

/** One hook over the six existing catalog endpoints. Only the selected one is requested. */
export function useCatalog(category: CategoryKey, args: Record<string, unknown>) {
  const all = {
    allopathic: useFindByAllAllopathicQuery(args, { skip: category !== "allopathic" }),
    ayurvedic: useFindByAllAyurvedicQuery(args, { skip: category !== "ayurvedic" }),
    herbal: useFindByAllHerbalQuery(args, { skip: category !== "herbal" }),
    homeopathic: useFindByAllHomeopathicbiochemicQuery(args, { skip: category !== "homeopathic" }),
    unani: useFindByAllUnaniQuery(args, { skip: category !== "unani" }),
    diagnostic: useFindByAllDiagnosticQuery(args, { skip: category !== "diagnostic" }),
  };
  const query = all[category];
  const response = query.data as { data?: CatalogRecord[]; meta?: { total?: number } } | undefined;
  return {
    records: response?.data ?? [],
    total: response?.meta?.total,
    loading: query.isFetching,
    error: query.isError ? query.error : undefined,
    refetch: query.refetch,
  };
}

export const recordName = (r: CatalogRecord) =>
  r.brandName || r.name || r.testName || r.nameEn || r.nameBn || "Unnamed record";
export const recordGeneric = (r: CatalogRecord) => r.genericName || r.genericNameAndStrength || r.composition || "";
export const recordCompany = (r: CatalogRecord) => r.pharmaceutical || r.manufacturer || r.company || "";
