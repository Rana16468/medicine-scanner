import { baseApi } from "../api/baseApi";

export type CatalogCategory =
  | "allopathic"
  | "homeopathic"
  | "ayurvedic"
  | "herbal"
  | "biochemic"
  | "unani"
  | "diagnostic";

export interface CatalogRecord {
  id: string | number;
  brandName?: string;
  name?: string;
  testName?: string;
  nameEn?: string;
  nameBn?: string;
  genericName?: string;
  genericNameAndStrength?: string;
  composition?: string;
  strength?: string;
  potency?: string;
  dosageForm?: string;
  pharmaceutical?: string;
  manufacturer?: string;
  company?: string;
  retailPriceTk?: string | number;
  category?: string;
  [key: string]: unknown;
}

export interface CatalogResponse {
  success: boolean;
  message?: string;
  data: CatalogRecord[];
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPage?: number;
  };
}

export interface CatalogArgs {
  category: CatalogCategory;
  page: number;
  limit: number;
  searchTerm: string;
  sortBy?: string;
  sortOrder?: string;
  dosageForm?: string;
}

const endpointByCategory: Record<CatalogCategory, string | undefined> = {
  allopathic:
    process.env.NEXT_PUBLIC_ALLOPATHIC_MEDICINE_API ||
    "/allopathic-medicine",
  homeopathic: process.env.NEXT_PUBLIC_HOMEOPATHIC_MEDICINE_API,
  ayurvedic: process.env.NEXT_PUBLIC_AYURVEDIC_MEDICINE_API,
  herbal: process.env.NEXT_PUBLIC_HERBAL_MEDICINE_API,
  biochemic: process.env.NEXT_PUBLIC_BIOCHEMIC_MEDICINE_API,
  unani: process.env.NEXT_PUBLIC_UNANI_MEDICINE_API,
  diagnostic: process.env.NEXT_PUBLIC_DIAGNOSTIC_TEST_API,
};

export const getCatalogEndpoint = (category: CatalogCategory) =>
  endpointByCategory[category]?.trim() || null;

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCatalogRecords: builder.query<CatalogResponse, CatalogArgs>({
      query: ({ category, ...params }) => ({
        url: getCatalogEndpoint(category) || "/__catalog_endpoint_unconfigured__",
        method: "GET",
        params,
      }),
      providesTags: (_result, _error, args) => [
        { type: "catalog", id: args.category },
      ],
    }),
  }),
});

export const { useGetCatalogRecordsQuery } = catalogApi;
