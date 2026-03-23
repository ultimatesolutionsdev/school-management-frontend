import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateFeeSetupRequest,
  GetFeeSetupDetailRes,
  GetFeeSetupListRes,
  UpdateFeeSetupRequest,
} from "./fee-setup.type";

export const FeeSetupAPI = {
  getList: async (): Promise<GetFeeSetupListRes> => {
    const res = await apiClient.get<GetFeeSetupListRes>("/fee-setups");
    return res.data;
  },
  getById: async (id: number): Promise<GetFeeSetupDetailRes> => {
    const res = await apiClient.get<GetFeeSetupDetailRes>(`/fee-setups/${id}`);
    return res.data;
  },
  create: async (
    reqData: CreateFeeSetupRequest,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/fee-setups", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateFeeSetupRequest,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/fee-setups/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/fee-setups/${id}`);
    return res.data;
  },
};
