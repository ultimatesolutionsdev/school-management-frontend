import { Subject } from "@/types";

export type CreateSubjectReq = {
  subjectName: string;
  subjectCode: string;
};
export type UpdateSubjectReq = {
  subjectName: string;
  subjectCode: string;
};
export type GetSubjectListRes = Subject[];
export type GetSubjectDetailRes = Subject;
