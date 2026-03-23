import { APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreatePositionReq,
  GetPositionDetailRes,
  GetPositionsListRes,
  UpdatePositionReq,
} from "./position.type";

export const PositionAPI = {
  getList: async (): Promise<GetPositionsListRes> => {
    const res = await apiClient.get<GetPositionsListRes>("/positions");
    return res.data;
  },
  getById: async (id: number): Promise<GetPositionDetailRes> => {
    const res = await apiClient.get<GetPositionDetailRes>(`/positions/${id}`);
    return res.data;
  },
  create: async (reqData: CreatePositionReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/positions", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdatePositionReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(
      `/positions/${id}`,
      reqData,
    );
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/positions/${id}`);
    return res.data;
  },
};
