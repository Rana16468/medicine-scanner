import { baseApi } from "../api/baseApi";

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type DoctorInformationBasePayload = {
  name: string;
  cPhoneNumber: string;
  cAddress: string;
  degrees: string;
  specialty?: string;
  hospitalName?: string;
  bmdcRegNo: string;
};

export type DoctorInformationPayload = DoctorInformationBasePayload & {
  latitude: number;
  longitude: number;
};

export type DoctorInformation = {
  id: number;
  cPhoneNumber: string;
  cAddress: string;
  bmdcRegNo: string;
  degrees: string;
  hospitalName: string | null;
  specialty: string | null;
  user: { name: string };
};

export type DoctorProfile = {
  role: "DOCTOR" | "ADMIN";
};

export type PrescriptionMedicinePayload = {
  medicineId: number;
  frequency: string;
  mealTiming: string;
  duration: string;
};

export type PrescriptionTestPayload = {
  testId: number;
};

export type UnmatchedMedicinePayload = {
  medicineName: string;
  frequency: string;
  mealTiming: string;
  duration: string;
};

export type CreatePrescriptionPayload = {
  prescription: {
    pName: string;
    pAge: number;
    phone: string;
    clinicalnotes?: string;
  };
  allopathic: PrescriptionMedicinePayload[];
  ayurvedic: PrescriptionMedicinePayload[];
  homeo: PrescriptionMedicinePayload[];
  unani: PrescriptionMedicinePayload[];
  herbal: PrescriptionMedicinePayload[];
  tests: PrescriptionTestPayload[];
  rxUnmatchedMedicines: UnmatchedMedicinePayload[];
  rxUnmatchedTests: Array<{ testName: string }>;
};

export type UpdatePrescriptionPayload = {
  prescription?: {
    pName?: string;
    pAge?: number;
    phone?: string;
    clinicalnotes?: string;
  };
  allopathic?: PrescriptionMedicinePayload[];
  ayurvedic?: PrescriptionMedicinePayload[];
  homeo?: PrescriptionMedicinePayload[];
  unani?: PrescriptionMedicinePayload[];
  herbal?: PrescriptionMedicinePayload[];
  tests?: PrescriptionTestPayload[];
  rxUnmatchedMedicines?: UnmatchedMedicinePayload[];
  rxUnmatchedTests?: Array<{ testName: string }>;
};

export type UpdatePrescriptionArgs = {
  id: number;
  body: UpdatePrescriptionPayload;
};

export type PrescriptionQueryArgs = {
  page?: number;
  limit?: number;
  searchTerm?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  startDate?: string;
  endDate?: string;
};

export type PrescriptionSummary = {
  id: number;
  pName: string;
  pAge: number;
  phone: string;
  publicToken: string;
  createdAt: string;
  updatedAt?: string;
};

export type PrescriptionListData = {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
  data: PrescriptionSummary[];
};

export type PrescriptionDetails = {
  id: number;
  publicToken: string;
  createdAt: string;
  updatedAt?: string;
  pName: string;
  pAge: number;
  phone: string;
  clinicalnotes: string | null;
  user: {
    name: string;
    doctorInfo: {
      cPhoneNumber: string;
      cAddress: string;
      degrees: string;
      specialty: string | null;
      hospitalName: string | null;
      bmdcRegNo: string;
    } | null;
  };
  allopathic: Array<{
    id: number;
    medicineId: number;
    frequency: string | null;
    mealTiming: string | null;
    duration: string | null;
    medicine: { genericName: string | null };
  }>;
  ayurvedic: Array<{
    id: number;
    medicineId: number;
    frequency: string | null;
    mealTiming: string | null;
    duration: string | null;
    medicine: { genericNameAndStrength: string | null };
  }>;
  homeo: Array<{
    id: number;
    medicineId: number;
    frequency: string | null;
    mealTiming: string | null;
    duration: string | null;
    medicine: { genericNameAndStrength: string | null };
  }>;
  unani: Array<{
    id: number;
    medicineId: number;
    frequency: string | null;
    mealTiming: string | null;
    duration: string | null;
    medicine: { genericNameAndStrength: string | null };
  }>;
  herbal: Array<{
    id: number;
    medicineId: number;
    frequency: string | null;
    mealTiming: string | null;
    duration: string | null;
    medicine: { genericNameAndStrength: string | null };
  }>;
  tests: Array<{
    id: number;
    testId: number;
    test: { nameEn: string };
  }>;
  rxUnmatchedMedicines: Array<{
    id: number;
    medicineName: string;
    frequency: string | null;
    mealTiming: string | null;
    duration: string | null;
  }>;
  rxUnmatchedTests: Array<{ id: number; testName: string }>;
};

export const prescriptionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDoctorProfile: builder.query<ApiEnvelope<DoctorProfile>, void>({
      query: () => ({
        url: "/auth/profile",
        method: "GET",
      }),
      providesTags: ["doctor-information"],
    }),
    getDoctorInformation: builder.query<
      ApiEnvelope<DoctorInformation | null>,
      void
    >({
      query: () => ({
        url: "/auth/find-doctor-information",
        method: "GET",
      }),
      providesTags: ["doctor-information"],
    }),
    updateDoctorInformation: builder.mutation<
      ApiEnvelope<unknown>,
      DoctorInformationPayload | DoctorInformationBasePayload
    >({
      query: (body) => ({
        url: "/auth/update-doctor-info",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["doctor-information"],
    }),
    createPrescription: builder.mutation<
      ApiEnvelope<{
        status: boolean;
        message: string;
        id?: number;
        publicToken?: string;
        createdAt?: string;
      }>,
      CreatePrescriptionPayload
    >({
      query: (body) => ({
        url: "/prescription/create-prescription",
        method: "POST",
        body,
      }),
      invalidatesTags: ["prescriptions"],
    }),
    deletePrescription: builder.mutation<
      ApiEnvelope<{ message: string }>,
      number
    >({
      query: (prescriptionId) => ({
        url: `/prescription/delete-prescription/${prescriptionId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["prescriptions"],
    }),
    getAllPrescriptions: builder.query<
      ApiEnvelope<PrescriptionListData>,
      PrescriptionQueryArgs
    >({
      query: (params) => ({
        url: "/prescription/find-all-prescription-user",
        method: "GET",
        params,
      }),
      providesTags: ["prescriptions"],
    }),

    getPrescriptionById: builder.query<
      ApiEnvelope<PrescriptionDetails>,
      number
    >({
      query: (prescriptionId) => ({
        url: `/prescription/find-by-specific-prescription/${prescriptionId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, prescriptionId) => [
        { type: "prescriptions", id: prescriptionId },
      ],
      keepUnusedDataFor: 60,
    }),
    getPrescriptionGrowth: builder.query({
      query: ({ year }: { year: number }) => ({
        url: "/prescription/prescription-growth",
        method: "GET",
        params: { year },
      }),
    }),
    getAllUnMatchMedicine: builder.query({
      query: (params) => ({
        url: `/prescription/find-by-unmatched-medicine`,
        method: "GET",
        params
      }),
      providesTags: ["prescriptions"],
    }),
    deleteUnMatchMedicine: builder.mutation({
      query: (id: number) => ({
        url: `/prescription/delete-unmatched-medicine/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: ['prescriptions']
    }),
    getAllUnmatchTest: builder.query({
      query: (params) => ({
        url: `/prescription/find-by-unmatched-tests`,
        method: "GET",
        params
      }),
      providesTags: ["prescriptions"],
    }),
    deleteUnMatchTest: builder.mutation({
      query: (id: number) => ({
        url: `/prescription/delete-unmatched-test/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: ['prescriptions']
    }),
    updatePrescription: builder.mutation<
      ApiEnvelope<unknown>,
      UpdatePrescriptionArgs
    >({
      query: ({ id, body }) => ({
        url: `/prescription/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "prescriptions", id },
        "prescriptions",
      ],
    }),
    getByPublicTokenPrescription: builder.query<
      ApiEnvelope<PrescriptionDetails>,
      string
    >({
      query: (publicToken) => ({
        url: `/prescription/public-token-qr/${encodeURIComponent(publicToken)}`,
        method: "GET"
      }),
      providesTags: ["prescriptions"],


    }),
  
  }),
});

export const {
  useGetDoctorProfileQuery,
  useGetDoctorInformationQuery,
  useUpdateDoctorInformationMutation,
  useCreatePrescriptionMutation,
  useDeletePrescriptionMutation,
  useGetAllPrescriptionsQuery,
  useLazyGetAllPrescriptionsQuery,
  useGetPrescriptionByIdQuery,
  useLazyGetPrescriptionByIdQuery,
  useGetPrescriptionGrowthQuery,
  useGetAllUnMatchMedicineQuery,
  useDeleteUnMatchMedicineMutation,
  useGetAllUnmatchTestQuery,
  useDeleteUnMatchTestMutation,
  useGetByPublicTokenPrescriptionQuery,
  useUpdatePrescriptionMutation
} = prescriptionApi;
