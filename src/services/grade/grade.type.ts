import { Grade } from "@/types";

export type CreateGradeReq = {
  name: string;
};
export type UpdateGradeReq = {
  name: string;
};
export type GetGradeListRes = Grade[];
export type GetGradeDetailRes = Grade;
