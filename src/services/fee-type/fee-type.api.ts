import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateFeeTypesReq,
  GetFeeTypesDetailRes,
  GetFeeTypesListRes,
  UpdateFeeTypesReq,
} from "./fee-type.type";

export const FeeTypesAPI = {
  getList: async (): Promise<GetFeeTypesListRes> => {
    const res = await apiClient.get<GetFeeTypesListRes>("/fee-types");
    return res.data;
  },
  getById: async (id: number): Promise<GetFeeTypesDetailRes> => {
    const res = await apiClient.get<GetFeeTypesDetailRes>(`/fee-types/${id}`);
    return res.data;
  },
  create: async (reqData: CreateFeeTypesReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/fee-types", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateFeeTypesReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/fee-types/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/fee-types/${id}`);
    return res.data;
  },
};
