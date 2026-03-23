import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateUserRolesReq,
  GetUserRolesDetailRes,
  GetUserRolesListRes,
  UpdateUserRolesReq,
} from "./user-role.type";

export const UserRolesAPI = {
  getList: async (): Promise<GetUserRolesListRes> => {
    const res = await apiClient.get<GetUserRolesListRes>("/user-roles");
    return res.data;
  },
  getById: async (id: number): Promise<GetUserRolesDetailRes> => {
    const res = await apiClient.get<GetUserRolesDetailRes>(`/user-roles/${id}`);
    return res.data;
  },
  create: async (reqData: CreateUserRolesReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/user-roles", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateUserRolesReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/user-roles/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/user-roles/${id}`);
    return res.data;
  },
};
