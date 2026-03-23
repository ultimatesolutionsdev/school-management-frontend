import { Township, APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateTownshipReq,
  GetTownshipDetailRes,
  GetTownshipListRes,
  UpdateTownshipReq,
} from "./township.type";

export const TownshipAPI = {
  getList: async (): Promise<GetTownshipListRes> => {
    const res = await apiClient.get<GetTownshipListRes>("/townships");
    return res.data;
  },

  getById: async (id: number): Promise<GetTownshipDetailRes> => {
    const res = await apiClient.get<GetTownshipDetailRes>(`/townships/${id}`);
    return res.data;
  },

  create: async (reqData: CreateTownshipReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/townships", reqData);
    return res.data;
  },

  update: async (
    id: number,
    reqData: UpdateTownshipReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/townships/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/townships/${id}`);
    return res.data;
  },
};
