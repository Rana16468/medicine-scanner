import { baseApi } from "../api/baseApi";


type ApiEnvelope<T> = {
    success: boolean;
    message?: string;
    data?: T;
};

export type DoctorLoginPayload = {
    name: string;
    email: string;
    role: "DOCTOR";
    os: string;
    browser: string;
    device: string;
    credential: string;
};

export type DoctorLoginResponse = {
    accessToken: string;
};

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createAccount: builder.mutation<ApiEnvelope<unknown>, unknown>({
            query: (userInfo: unknown) => ({
                url: "/user/create-user",
                method: "POST",
                body: userInfo,
                credentials: "include"

            }),
            invalidatesTags: ["users"],
        }),
        myProfile: builder.query<ApiEnvelope<unknown>, void>({
            query: () => ({
                url: "/user/my-profile",
                method: "GET",
            }),
            providesTags: ["users"],
        }),
        avater: builder.query<ApiEnvelope<unknown>, void>({
            query: () => ({
                url: "/user/avater",
                method: "GET",
            }),
            providesTags: ["users"],

        }),
        getMyProfile: builder.query<ApiEnvelope<unknown>, void>({
            query: () => ({
                url: "/auth/profile",
                method: "GET",
            }),
            providesTags: ["users"],


        }),

        getAllUserList: builder.query({
            query: (params) => ({
                url: `/user/find-by-all-user`,
                method: "GET",
                params
            }),
            providesTags: ["users"],
        }),
        doctorLogin: builder.mutation<
            ApiEnvelope<DoctorLoginResponse>,
            DoctorLoginPayload
        >({
            query: (body) => ({
                url: `/user/create-user`,
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ['users']
        }),
        getAllMedicineList: builder.query({
            query: () => ({
                url: `/user/all-medicine-list`,
                method: 'GET'
            }),
            providesTags: ["users"],
        }),
        getUserGrowth: builder.query({
            query: ({ year }: { year: number }) => ({
                url: "/user/user-growth",
                method: "GET",
                params: { year },
            }),
        }),
    }),
});

export const { useCreateAccountMutation, useMyProfileQuery,
    useAvaterQuery, useGetMyProfileQuery, useGetAllUserListQuery,
    useDoctorLoginMutation,
    useGetAllMedicineListQuery,
    useGetUserGrowthQuery


} = authApi;