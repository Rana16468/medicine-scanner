import { baseApi } from "../api/baseApi";




export const herbalMedicineApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        findByAllHerbal: builder.query({
            query: (params) => ({
                url: "/herbal-medicine",
                method: "GET",
                params
            }),
            providesTags: ["herbal-medicine"],
        }),

    }),
});

export const {
    useFindByAllHerbalQuery
} = herbalMedicineApi;