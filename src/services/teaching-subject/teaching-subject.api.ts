import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateTeachingSubjectReq,
  GetTeachingSubjectListRes,
  GetTeachingSubjectDetailRes,
  UpdateTeachingSubjectReq,
} from "./teaching-subject.type";

export const TeachingSubjectAPI = {
  getList: async (): Promise<GetTeachingSubjectListRes> => {
    const res =
      await apiClient.get<GetTeachingSubjectListRes>("/teaching-subjects");
    return res.data;
  },
  getById: async (id: number): Promise<GetTeachingSubjectDetailRes> => {
    const res = await apiClient.get<GetTeachingSubjectDetailRes>(
      `/teaching-subjects/${id}`,
    );
    return res.data;
  },
  create: async (
    reqData: CreateTeachingSubjectReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/teaching-subjects",
      reqData,
    );
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateTeachingSubjectReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/teaching-subjects/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(
      `/teaching-subjects/${id}`,
    );
    return res.data;
  },
};
