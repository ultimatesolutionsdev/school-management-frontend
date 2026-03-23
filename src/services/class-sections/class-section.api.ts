import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateClassSectionReq,
  GetClassSectionDetailRes,
  GetClassSectionListRes,
  UpdateClassSectionReq,
} from "./class-section.type";

export const ClassSectionAPI = {
  getList: async (): Promise<GetClassSectionListRes> => {
    const res = await apiClient.get<GetClassSectionListRes>("/class-sections");
    return res.data;
  },

  getById: async (id: number): Promise<GetClassSectionDetailRes> => {
    const res = await apiClient.get<GetClassSectionDetailRes>(
      `/class-sections/${id}`,
    );
    return res.data;
  },

  create: async (
    reqData: CreateClassSectionReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/class-sections",
      reqData,
    );
    return res.data;
  },

  update: async (
    id: number,
    reqData: UpdateClassSectionReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/class-sections/${id}`,
      reqData,
    );
    return res.data;
  },

  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(
      `/class-sections/${id}`,
    );
    return res.data;
  },
};
