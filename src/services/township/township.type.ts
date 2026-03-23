import { Township, City } from "@/types";

export type CreateTownshipReq = {
  cityId: number;
  name: string;
};

export type UpdateTownshipReq = {
  cityId: number;
  name: string;
};

export type GetTownshipListRes = (Township & {
  city: City | null;
})[];

export type GetTownshipDetailRes = Township & {
  city: City | null;
};
