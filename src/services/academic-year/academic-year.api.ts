import { AcademicYear, APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateAcademicYearReq,
  GetAcademicYearDetailRes,
  GetAcademicYearListRes,
  UpdateAcademicYearReq,
} from "./academic-year.type";

export const AcademicYearAPI = {
  getList: async (): Promise<GetAcademicYearListRes> => {
    const res = await apiClient.get<GetAcademicYearListRes>("/academic-years");
    return res.data;
  },
  getById: async (id: number): Promise<GetAcademicYearDetailRes> => {
    const res = await apiClient.get<GetAcademicYearDetailRes>(
      `/academic-years/${id}`,
    );
    return res.data;
  },
  create: async (
    reqData: CreateAcademicYearReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/academic-years",
      reqData,
    );
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateAcademicYearReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/academic-years/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(
      `/academic-years/${id}`,
    );
    return res.data;
  },
};
