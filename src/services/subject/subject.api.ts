import { APIActionResponse } from "@/types";
import {
  CreateSubjectReq,
  UpdateSubjectReq,
  GetSubjectDetailRes,
  GetSubjectListRes,
} from "./subject.type";
import { apiClient } from "../api-client";

export const SubjectAPI = {
  getList: async (): Promise<GetSubjectListRes> => {
    const res = await apiClient.get<GetSubjectListRes>("/subjects");
    return res.data;
  },
  getById: async (id: number): Promise<GetSubjectDetailRes> => {
    const res = await apiClient.get<GetSubjectDetailRes>(`/subjects/${id}`);
    return res.data;
  },
  create: async (reqData: CreateSubjectReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/subjects", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateSubjectReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/subjects/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/subjects/${id}`);
    return res.data;
  },
};
