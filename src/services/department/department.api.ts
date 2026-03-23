import { Department, APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateDepartmentReq,
  GetDepartmentDetailRes,
  GetDepartmentListRes,
  UpdateDepartmentReq,
} from "./department.type";

export const DepartmentAPI = {
  getList: async (): Promise<GetDepartmentListRes> => {
    const res = await apiClient.get<GetDepartmentListRes>("/departments");
    return res.data;
  },
  getById: async (id: number): Promise<GetDepartmentDetailRes> => {
    const res = await apiClient.get<GetDepartmentDetailRes>(
      `/departments/${id}`,
    );
    return res.data;
  },
  create: async (reqData: CreateDepartmentReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/departments",
      reqData,
    );
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateDepartmentReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/departments/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/departments/${id}`);
    return res.data;
  },
};
