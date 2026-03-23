import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateUserTemplateReq,
  GetUserTemplateDetailRes,
  GetUserTemplateListRes,
  UpdateUserTemplateReq,
} from "./user-template.type";

export const UserTemplateAPI = {
  getList: async (): Promise<GetUserTemplateListRes> => {
    const res = await apiClient.get<GetUserTemplateListRes>("/user-templates");
    return res.data;
  },
  getById: async (id: number): Promise<GetUserTemplateDetailRes> => {
    const res = await apiClient.get<GetUserTemplateDetailRes>(
      `/user-templates/${id}`,
    );
    return res.data;
  }, 
  create: async (
    reqData: CreateUserTemplateReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/user-templates",
      reqData,
    );
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateUserTemplateReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/user-templates/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(
      `/user-templates/${id}`,
    );
    return res.data;
  },
};
