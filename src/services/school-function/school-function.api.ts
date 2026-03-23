import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateSchoolFunctionReq,
  GetSchoolFunctionsDetailRes,
  GetSchoolFunctionsListRes,
  UpdateSchoolFunctionReq,
} from "./school-function.type";

export const SchoolFunctionsAPI = {
  getList: async (): Promise<GetSchoolFunctionsListRes> => {
    const res =
      await apiClient.get<GetSchoolFunctionsListRes>("/school-functions");
    return res.data;
  },
  getById: async (id: number): Promise<GetSchoolFunctionsDetailRes> => {
    const res = await apiClient.get<GetSchoolFunctionsDetailRes>(
      `/school-functions/${id}`,
    );
    return res.data;
  },
  create: async (
    reqData: CreateSchoolFunctionReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/school-functions",
      reqData,
    );
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateSchoolFunctionReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/school-functions/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(
      `/school-functions/${id}`,
    );
    return res.data;
  },
};
