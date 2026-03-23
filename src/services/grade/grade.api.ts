import { Grade, APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateGradeReq,
  GetGradeDetailRes,
  GetGradeListRes,
  UpdateGradeReq,
} from "./grade.type";

export const GradeAPI = {
  getList: async (): Promise<GetGradeListRes> => {
    const res = await apiClient.get<GetGradeListRes>("/grades");
    return res.data;
  },
  getById: async (id: number): Promise<GetGradeDetailRes> => {
    const res = await apiClient.get<GetGradeDetailRes>(`/grades/${id}`);
    return res.data;
  },
  create: async (reqData: CreateGradeReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(`/grades/`, reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateGradeReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/grades/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/grades/${id}`);
    return res.data;
  },
};
