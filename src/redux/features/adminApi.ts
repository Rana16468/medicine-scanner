import { baseApi } from "../api/baseApi";
import type {
    PrescriptionListData,
    PrescriptionQueryArgs,
} from "./prescriptionApi";

export type AdminModule =
    | "allopathic-medicine"
    | "ayurvedic-medicine"
    | "herbal-medicine"
    | "homeopathic-and-biochemic"
    | "unani-medicine"
    | "diagnostic-test";

export type AdminRecord = {
    id: number;
    [key: string]: unknown;
};

export type ApiEnvelope<T> = {
    success: boolean;
    message?: string;
    data: T;
    meta?: {
        page: number;
        limit: number;
        total: number;
        totalPage: number;
    };
};

export type AdminProfile = {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "MENTOR" | "STUDENT";
    status: "ACTIVE" | "BLOCKED";
    photo?: string | null;
    isVerify: boolean;
    createdAt: string;
};

export type LoginPayload = {
    email: string;
    password: string;
    os?: string;
    browser?: string;
    device?: string;
};

export type CreateUserPayload = {
    name: string;
    email?: string;
    password?: string;
    role?: "ADMIN" | "MENTOR" | "STUDENT";
    status?: "ACTIVE" | "BLOCKED";
    isVerify?: boolean;
    photo?: string;
    os?: string;
    browser?: string;
    device?: string;
};

export type CreateAdminPayload = {
    name: string;
    phone: string;
    password: string;
    email: string;
    role?: "ADMIN";
    status?: "ACTIVE" | "BLOCKED";
    isVerify?: boolean;
};

export type ListArgs = {
    module: AdminModule;
    page: number;
    limit: number;
    searchTerm?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    filters?: Record<string, string | number | boolean>;
};

export type RecordArgs = {
    module: AdminModule;
    id: number;
};

export type CreateRecordArgs = {
    module: AdminModule;
    body: unknown;
};

export type UpdateRecordArgs = RecordArgs & {
    body: Record<string, unknown>;
};

export const adminApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        adminLogin: builder.mutation<
            ApiEnvelope<{ accessToken: string; refreshToken: string }>,
            LoginPayload
        >({
            query: (body) => ({
                url: "/auth/admin-login",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["admin-profile"],
        }),
        refreshAdminToken: builder.mutation<
            ApiEnvelope<{ accessToken: string | null }>,
            void
        >({
            query: () => ({
                url: "/auth/refresh-token",
                method: "POST",
                credentials: "include",
            }),
        }),
        getAdminProfile: builder.query<ApiEnvelope<AdminProfile>, void>({
            query: () => ({
                url: "/auth/profile",
                method: "GET",
            }),
            providesTags: ["admin-profile"],
        }),
        createUser: builder.mutation<ApiEnvelope<unknown>, CreateUserPayload>({
            query: (body) => ({
                url: "/user/create-user",
                method: "POST",
                body,
            }),
            invalidatesTags: ["admin-users"],
        }),
        createAdminAccount: builder.mutation<
            ApiEnvelope<unknown>,
            CreateAdminPayload
        >({
            query: (body) => ({
                url: "/user/create-admin-account",
                method: "POST",
                body,
            }),
            invalidatesTags: ["admin-users"],
        }),
        googleAuth: builder.mutation<ApiEnvelope<unknown>, CreateUserPayload>({
            query: (body) => ({
                url: "/user/googleauth",
                method: "POST",
                body,
            }),
            invalidatesTags: ["admin-users"],
        }),
        getAllPrescriptionsAdmin: builder.query<
            ApiEnvelope<PrescriptionListData>,
            PrescriptionQueryArgs
        >({
            query: (params) => ({
                url: "/prescription/find-all-prescription-admin",
                method: "GET",
                params,
            }),
            providesTags: ["admin-prescriptions"],
        }),
        getAdminRecords: builder.query<
            ApiEnvelope<AdminRecord[]>,
            ListArgs
        >({
            query: ({ module, filters, ...params }) => ({
                url: `/${module}`,
                method: "GET",
                params: {
                    ...params,
                    ...filters,
                },
            }),
            providesTags: (_result, _error, args) => [
                { type: "admin-catalog", id: args.module },
            ],
        }),
        getAdminRecordById: builder.query<ApiEnvelope<AdminRecord>, RecordArgs>({
            query: ({ module, id }) => ({
                url: `/${module}/${id}`,
                method: "GET",
            }),
            providesTags: (_result, _error, args) => [
                { type: "admin-catalog", id: `${args.module}-${args.id}` },
            ],
        }),
        createAdminRecords: builder.mutation<
            ApiEnvelope<unknown>,
            CreateRecordArgs
        >({
            query: ({ module, body }) => ({
                url: `/${module}`,
                method: "POST",
                body,
            }),
            invalidatesTags: (_result, _error, args) => [
                { type: "admin-catalog", id: args.module },
            ],
        }),
        updateAdminRecord: builder.mutation<
            ApiEnvelope<unknown>,
            UpdateRecordArgs
        >({
            query: ({ module, id, body }) => ({
                url: `/${module}/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: (_result, _error, args) => [
                { type: "admin-catalog", id: args.module },
                { type: "admin-catalog", id: `${args.module}-${args.id}` },
            ],
        }),
        deleteAdminRecord: builder.mutation<
            ApiEnvelope<unknown>,
            RecordArgs
        >({
            query: ({ module, id }) => ({
                url: `/${module}/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, args) => [
                { type: "admin-catalog", id: args.module },
                { type: "admin-catalog", id: `${args.module}-${args.id}` },
            ],
        }),
    }),
});

export const {
    useAdminLoginMutation,
    useRefreshAdminTokenMutation,
    useGetAdminProfileQuery,
    useCreateUserMutation,
    useCreateAdminAccountMutation,
    useGoogleAuthMutation,
    useGetAllPrescriptionsAdminQuery,
    useGetAdminRecordsQuery,
    useLazyGetAdminRecordByIdQuery,
    useCreateAdminRecordsMutation,
    useUpdateAdminRecordMutation,
    useDeleteAdminRecordMutation,
} = adminApi;
