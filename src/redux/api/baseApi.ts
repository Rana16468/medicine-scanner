
import {
    deleteToken,
    isLogoutInProgress,
    TOKEN_NAME,
    tokenRecorded,
} from "@/app/utils/LocalStore";
import {
    BaseQueryFn,
    createApi,
    FetchArgs,
    fetchBaseQuery,
    FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";



const rawBaseQuery = fetchBaseQuery({
    baseUrl: 'https://medicine-recorded-backend-production.up.railway.app/api/v1',
    credentials: "include",
    timeout: 20000,
    prepareHeaders: (headers) => {
        let token: string | null = null;
        if (typeof window !== "undefined") {
            try {
                token = localStorage.getItem(TOKEN_NAME);
            } catch (error) {
                console.error("Could not read the access token for the API request:", error);
            }
        }

        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }

        return headers;
    },
});

// Many requests can fail with 401 together; they share one refresh call.
let refreshing: Promise<Awaited<ReturnType<typeof rawBaseQuery>>> | null = null;

const baseQuery: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);
    const url = typeof args === "string" ? args : args.url;

    if (
        result.error?.status === 401 &&
        !isLogoutInProgress() &&
        url !== "/auth/admin-login" &&
        url !== "/auth/refresh-token"
    ) {
        const refreshResult = await (refreshing ??= Promise.resolve(rawBaseQuery(
            {
                url: "/auth/refresh-token",
                method: "POST",
                credentials: "include",
            },
            api,
            extraOptions,
        )).finally(() => { refreshing = null; }));

        const refreshData = refreshResult.data as
            | {
                data?: {
                    accessToken?: string | null;
                };
            }
            | undefined;
        const accessToken = refreshData?.data?.accessToken;

        if (
            !isLogoutInProgress() &&
            accessToken &&
            tokenRecorded(accessToken)
        ) {
            result = await rawBaseQuery(args, api, extraOptions);
        } else {
            deleteToken();
        }
    }

    return result;
};

export const baseApi = createApi({
    reducerPath: "baseApi",
    baseQuery,
    keepUnusedDataFor: 180, // reuse recent results instead of calling the API again
    tagTypes: [
        "users",
        "ayurvedic-medicine",
        "allopathic-medicine",
        "herbal-medicine",
        "homeopathicbiochemic",
        "unani-medicine",
        "diagnostic-test",
        "expenses",
        "subscriptionUser",
        "admin-catalog",
        "admin-profile",
        "admin-users",
        "catalog",
        "doctor-information",
        "prescriptions",
        "admin-prescriptions",
    ],
    endpoints: () => ({}),
});