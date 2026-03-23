import { City, APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateCityReq,
  GetCityDetailRes,
  GetCityListRes,
  UpdateCityReq,
} from "./city.type";

export const CityAPI = {
  getList: async (): Promise<GetCityListRes> => {
    const res = await apiClient.get<GetCityListRes>("/cities");
    return res.data;
  },
  getById: async (id: number): Promise<GetCityDetailRes> => {
    const res = await apiClient.get<GetCityDetailRes>(`/cities/${id}`);
    return res.data;
  },
  create: async (reqData: CreateCityReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/cities", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateCityReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/cities/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/cities/${id}`);
    return res.data;
  },
};
