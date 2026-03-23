import { FeeType } from "@/types";

export type CreateFeeTypesReq = {
  name: string;
};
export type UpdateFeeTypesReq = {
  name: string;
};
export type GetFeeTypesListRes = FeeType[];
export type GetFeeTypesDetailRes = FeeType;
