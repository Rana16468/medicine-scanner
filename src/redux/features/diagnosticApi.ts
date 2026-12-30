import { baseApi } from "../api/baseApi";




export const diagnosticTestApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        findByAllDiagnostic: builder.query({
            query: (params) => ({
                url: "/diagnostic-test",
                method: "GET",
                params
            }),
            providesTags: ["diagnostic-test"],
        }),

    }),
});

export const {
useFindByAllDiagnosticQuery
} = diagnosticTestApi;