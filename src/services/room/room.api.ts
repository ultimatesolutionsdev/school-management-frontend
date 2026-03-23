import { Room, APIActionResponse } from "@/types";
import { apiClient } from "../api-client";
import {
  CreateRoomReq,
  GetRoomDetailRes,
  GetRoomListRes,
  UpdateRoomReq,
} from "./room.type";

export const RoomAPI = {
  getList: async (): Promise<GetRoomListRes> => {
    const res = await apiClient.get<GetRoomListRes>("/rooms");
    return res.data;
  },
  getById: async (id: number): Promise<GetRoomDetailRes> => {
    const res = await apiClient.get<GetRoomDetailRes>(`/rooms/${id}`);
    return res.data;
  },
  create: async (reqData: CreateRoomReq): Promise<APIActionResponse> => {
    const res = await apiClient.post<APIActionResponse>("/rooms", reqData);
    return res.data;
  },
  update: async (
    id: number,
    reqData: UpdateRoomReq,
  ): Promise<APIActionResponse> => {
    const res = await apiClient.put<APIActionResponse>(`/rooms/${id}`, reqData);
    return res.data;
  },
  delete: async (id: number): Promise<APIActionResponse> => {
    const res = await apiClient.delete<APIActionResponse>(`/rooms/${id}`);
    return res.data;
  },
};
