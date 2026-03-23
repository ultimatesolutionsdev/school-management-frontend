import { apiClient } from "../api-client";
import {
  CreateSchoolBusReq,
  GetSchoolBusDetailRes,
  GetSchoolBusListRes,
  UpdateSchoolBusReq,
} from "./school-bus.type";
import { APIActionResponse, Driver } from "@/types";

export const SchoolBusesAPI = {
  getList: async (): Promise<GetSchoolBusListRes> => {
    const res = await apiClient.get<GetSchoolBusListRes>("/school-buses");
    return res.data;
  },
  getDriverList: async (): Promise<Driver[]> => {
    const res = await apiClient.get<Driver[]>("/employees/drivers");
    return res.data;
  },
  getById: async (id: number): Promise<GetSchoolBusDetailRes> => {
    const res = await apiClient.get<GetSchoolBusDetailRes>(
      `/school-buses/${id}`,
    );
    return res.data;
  },
  create: async (reqData: CreateSchoolBusReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>(
      "/school-buses",
      reqData,
    );
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateSchoolBusReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/school-buses/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(
      `/school-buses/${id}`,
    );
    return res.data;
  },
};
