import { City } from "@/types";

export type CreateCityReq = {
  name: string;
};

export type UpdateCityReq = {
  name: string;
};

export type GetCityListRes = City[];
export type GetCityDetailRes = City;

export type { City };
