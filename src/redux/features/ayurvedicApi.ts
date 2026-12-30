import { baseApi } from "../api/baseApi";




export const ayurvedicMedicineApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        findByAllAyurvedic: builder.query({
            query: (params) => ({
                url: "/ayurvedic-medicine",
                method: "GET",
                params
            }),
            providesTags: ["ayurvedic-medicine"],
        }),

    }),
});

export const {
     useFindByAllAyurvedicQuery,
} = ayurvedicMedicineApi;