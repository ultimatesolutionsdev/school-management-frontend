import { SchoolBus } from "@/types";

export type CreateSchoolBusReq = {
  carNo: string;
  carType: string;
  driverId: number;
};
export type UpdateSchoolBusReq = {
  carNo?: string;
  carType?: string;
  driverId?: number;
};
export type GetSchoolBusListRes = SchoolBus[];
export type GetSchoolBusDetailRes = SchoolBus;
