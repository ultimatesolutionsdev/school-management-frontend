import { Grade } from "./grade";

export type TeachingTime = {
  id: number;
  academicYearId: number;
  teachingTimeGrades: TeachingTimeGrade[];
  teachingTimePeriods: TeachingTimePeriod[];
};
export type TeachingTimeGrade = {
  gradeId: number;
  grade?: Grade;
};

export type TeachingTimePeriod = {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  duration: number;
  isBreak: boolean;
};
