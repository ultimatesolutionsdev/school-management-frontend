import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateTeachingTimeRequest,
  GetTeachingTimeDetailRes,
  GetTeachingTimeListRes,
  UpdateTeachingTimeRequest,
} from "./teaching-time.type";

export const TeachingTimeAPI = {
  getList: async (): Promise<GetTeachingTimeListRes> => {
    const res = await apiClient.get<GetTeachingTimeListRes>("/teaching-times");
    return res.data;
  },
  getById: async (id: number): Promise<GetTeachingTimeDetailRes> => {
    const res = await apiClient.get<GetTeachingTimeDetailRes>(
      `/teaching-times/${id}`,
    );
    return res.data;
  },
  create: async (
    reqData: CreateTeachingTimeRequest,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/teaching-times",
      reqData,
    );
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateTeachingTimeRequest,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/teaching-times/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(
      `/teaching-times/${id}`,
    );
    return res.data;
  },
};
