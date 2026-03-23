import { Department } from "@/types";

export type CreateDepartmentReq = {
  name: string;
};

export type UpdateDepartmentReq = {
  name: string;
};

export type GetDepartmentListRes = Department[];

export type GetDepartmentDetailRes = Department;
