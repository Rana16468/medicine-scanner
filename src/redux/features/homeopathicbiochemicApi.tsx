import { baseApi } from "../api/baseApi";

export const homeopathicbiochemicApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    findByAllHomeopathicbiochemic: builder.query({
      query: (params) => ({
        url: "/homeopathic-and-biochemic",
        method: "GET",
        params,
      }),
      providesTags: ["homeopathicbiochemic"],
    }),
  }),
});

export const { useFindByAllHomeopathicbiochemicQuery } =
  homeopathicbiochemicApi;
