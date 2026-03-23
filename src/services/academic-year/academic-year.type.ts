import { AcademicYear } from "@/types";

export type CreateAcademicYearReq = {
  name: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
};

export type UpdateAcademicYearReq = {
  name: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
};

export type GetAcademicYearListRes = AcademicYear[];

export type GetAcademicYearDetailRes = AcademicYear;
