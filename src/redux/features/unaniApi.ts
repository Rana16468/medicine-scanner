import { baseApi } from "../api/baseApi";




export const unaniApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        findByAllUnani: builder.query({
            query: (params) => ({
                url: "/unani-medicine",
                method: "GET",
                params
            }),
            providesTags: ["unani-medicine"],
        }),

    }),
});

export const {
   useFindByAllUnaniQuery
} = unaniApi;