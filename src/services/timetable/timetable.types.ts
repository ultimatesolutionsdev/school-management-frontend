import { AcademicYear } from "@/types";
import { GetClassSectionDetailRes } from "../class-sections";
import { ClassSection } from "@/types/class-section";
import { TimetablePeriod } from "@/types/timetable-period";
import { TeachingTimePeriod } from "@/types/teaching-time-period";

export type CreateTimetableReq = {
  academicYearId: number;
  classSectionId: number;
  timetablePeriods: TimetablePeriodReq[];
};

export type UpdateTimetableReq = {
  academicYearId: number;
  classSectionId: number;
  timetablePeriods: TimetablePeriodReq[];
};

type TimetablePeriodReq = {
  employeeId: number;
  subjectId: number;
  dayOfWeek: string;
  teachingTimePeriodId: number;
};

export type GetTimetableListRes = {
  id: number;
  classSection: GetClassSectionDetailRes;
  academicYear: AcademicYear;
  timetablePeriods: [];
}[];

export type GetTimetableDetailRes = {
  id: number;
  classSection: ClassSection;
  academicYear: AcademicYear;
  timetablePeriods: TimetablePeriod[];
};

export type GetTeachingPeriodByAcademicYear_Grade = {
  teachingTimePeriods: TeachingTimePeriod[];
};
