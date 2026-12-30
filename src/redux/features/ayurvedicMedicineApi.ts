import { baseApi } from "../api/baseApi";


export const ayurvedicMedicineApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        findByAllAllopathic: builder.query({
            query: (params) => ({
                url: "/allopathic-medicine",
                method: "GET",
                params
            }),
            providesTags: ["allopathic-medicine"],
        }),

    }),
});

export const { useFindByAllAllopathicQuery } = ayurvedicMedicineApi;