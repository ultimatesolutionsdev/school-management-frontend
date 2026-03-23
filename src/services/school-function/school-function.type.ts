import { SchoolFunction } from "@/types/school-function";

export type CreateSchoolFunctionReq = {
  name: string;
  groupName: string;
  functionCode: string;
};
export type UpdateSchoolFunctionReq = {
  name: string;
  groupName: string;
  functionCode: string;
};
export type GetSchoolFunctionsListRes = SchoolFunction[];
export type GetSchoolFunctionsDetailRes = SchoolFunction;
