import { Position } from "@/types";

export type CreatePositionReq = {
  name: string;
};
export type UpdatePositionReq = {
  name: string;
};
export type GetPositionsListRes = Position[];
export type GetPositionDetailRes = Position;
