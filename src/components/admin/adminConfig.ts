import type { AdminModule } from "@/redux/features/adminApi";

export type FieldType =
    | "text"
    | "number"
    | "boolean"
    | "select"
    | "range";

export type AdminField = {
    key: string;
    label: string;
    type: FieldType;
    required?: boolean;
    options?: string[];
};

export type ModuleConfig = {
    label: string;
    shortLabel: string;
    module: AdminModule;
    fields: AdminField[];
    tableFields: string[];
};

const medicineFields: AdminField[] = [
    { key: "pharmaceutical", label: "Pharmaceutical", type: "text", required: true },
    { key: "brandName", label: "Brand name", type: "text", required: true },
];

export const moduleConfigs: ModuleConfig[] = [
    {
        label: "Allopathic medicines",
        shortLabel: "Allopathic",
        module: "allopathic-medicine",
        fields: [
            ...medicineFields,
            { key: "genericName", label: "Generic name", type: "text" },
            { key: "strength", label: "Strength", type: "text" },
            { key: "dosageForm", label: "Dosage form", type: "text" },
            { key: "retailPriceTk", label: "Retail price (BDT)", type: "text" },
        ],
        tableFields: [
            "brandName",
            "genericName",
            "strength",
            "dosageForm",
            "retailPriceTk",
        ],
    },
    {
        label: "Ayurvedic medicines",
        shortLabel: "Ayurvedic",
        module: "ayurvedic-medicine",
        fields: [
            ...medicineFields,
            {
                key: "genericNameAndStrength",
                label: "Generic name & strength",
                type: "text",
            },
            { key: "dosageForm", label: "Dosage form", type: "text" },
        ],
        tableFields: [
            "brandName",
            "genericNameAndStrength",
            "dosageForm",
        ],
    },
    {
        label: "Herbal medicines",
        shortLabel: "Herbal",
        module: "herbal-medicine",
        fields: [
            ...medicineFields,
            {
                key: "genericNameAndStrength",
                label: "Generic name & strength",
                type: "text",
            },
            { key: "dosageForm", label: "Dosage form", type: "text" },
        ],
        tableFields: [
            "brandName",
            "genericNameAndStrength",
            "dosageForm",
        ],
    },
    {
        label: "Homeopathic & biochemic",
        shortLabel: "Homeopathic",
        module: "homeopathic-and-biochemic",
        fields: [
            ...medicineFields,
            {
                key: "genericNameAndStrength",
                label: "Generic name & strength",
                type: "text",
            },
            { key: "dosageForm", label: "Dosage form", type: "text" },
        ],
        tableFields: [
            "brandName",
            "genericNameAndStrength",
            "dosageForm",
        ],
    },
    {
        label: "Unani medicines",
        shortLabel: "Unani",
        module: "unani-medicine",
        fields: [
            ...medicineFields,
            {
                key: "genericNameAndStrength",
                label: "Generic name & strength",
                type: "text",
            },
            { key: "dosageForm", label: "Dosage form", type: "text" },
        ],
        tableFields: [
            "brandName",
            "genericNameAndStrength",
            "dosageForm",
        ],
    },
    {
        label: "Diagnostic tests",
        shortLabel: "Diagnostics",
        module: "diagnostic-test",
        fields: [
            { key: "name_en", label: "Name (English)", type: "text", required: true },
            { key: "name_bn", label: "Name (Bangla)", type: "text", required: true },
            { key: "category", label: "Category", type: "text", required: true },
            {
                key: "sample_or_modality",
                label: "Sample or modality",
                type: "text",
                required: true,
            },
            { key: "fasting_required", label: "Fasting required", type: "boolean" },
            {
                key: "description_en",
                label: "Description (English)",
                type: "text",
                required: true,
            },
            {
                key: "description_bn",
                label: "Description (Bangla)",
                type: "text",
                required: true,
            },
            {
                key: "commonly_done_in_bangladesh",
                label: "Common in Bangladesh",
                type: "boolean",
            },
            {
                key: "govt_hospital_price_bdt",
                label: "Government hospital price",
                type: "number",
            },
            {
                key: "dghs_fixed_price_private_bdt",
                label: "DGHS fixed private price",
                type: "number",
            },
            {
                key: "dghs_price_range_private_bdt",
                label: "DGHS private range",
                type: "range",
            },
            {
                key: "approx_private_price_bdt",
                label: "Approximate private price",
                type: "number",
            },
            {
                key: "price_basis",
                label: "Price basis",
                type: "select",
                options: ["dghs_fixed", "estimate"],
            },
            { key: "price_note", label: "Price note", type: "text" },
        ],
        tableFields: ["nameEn", "nameBn", "category", "sampleOrModality"],
    },
];

export const getModuleConfig = (module: AdminModule) =>
    moduleConfigs.find((item) => item.module === module) ?? moduleConfigs[0];

export const toFormValues = (
    module: AdminModule,
    record: Record<string, unknown>,
) => {
    if (module !== "diagnostic-test") {
        return { ...record };
    }

    const category = record.category as
        | { name?: string }
        | undefined;
    const min = record.dghsPriceMinBdt;
    const max = record.dghsPriceMaxBdt;

    return {
        name_en: record.nameEn,
        name_bn: record.nameBn,
        category: category?.name,
        sample_or_modality: record.sampleOrModality,
        fasting_required: record.fastingRequired,
        description_en: record.descriptionEn,
        description_bn: record.descriptionBn,
        commonly_done_in_bangladesh: record.commonlyDoneInBangladesh,
        govt_hospital_price_bdt: record.govtHospitalPriceBdt,
        dghs_fixed_price_private_bdt: record.dghsFixedPricePrivateBdt,
        dghs_price_range_private_bdt:
            min !== undefined || max !== undefined ? [min, max] : undefined,
        approx_private_price_bdt: record.approxPrivatePriceBdt,
        price_basis: record.priceBasis,
        price_note: record.priceNote,
    };
};
