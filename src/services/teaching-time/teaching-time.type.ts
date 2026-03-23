import { AcademicYear } from "@/types";
import {
  TeachingTime,
  TeachingTimeGrade,
  TeachingTimePeriod,
} from "@/types/teaching-time";

export type CreateTeachingTimeRequest = {
  academicYearId: number;
  teachingTimeGrades?: TeachingTimeGrade[];
  teachingTimePeriods?: TeachingTimePeriod[];
};

export type UpdateTeachingTimeRequest = {
  academicYearId: number;
  teachingTimeGrades?: TeachingTimeGrade[];
  teachingTimePeriods?: TeachingTimePeriod[];
};

export type GetTeachingTimeListRes = (TeachingTime & {
  academicYear: AcademicYear | null;
  teachingTimeGrades: TeachingTimeGrade[];
  teachingTimePeriods: TeachingTimePeriod[];
})[];

export type GetTeachingTimeDetailRes = TeachingTime & {
  academicYear: AcademicYear | null;
  teachingTimeGrades: TeachingTimeGrade[];
  teachingTimePeriods: TeachingTimePeriod[];
};
