import { Room } from "@/types";

export type CreateRoomReq = {
  name: string;
  floor: string | null;
  building: string | null;
};

export type UpdateRoomReq = {
  name: string;
  floor: string | null;
  building: string | null;
};

export type GetRoomListRes = Room[];

export type GetRoomDetailRes = Room;
