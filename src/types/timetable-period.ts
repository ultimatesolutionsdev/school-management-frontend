import { Subjects } from "react-hook-form";
import { Employee } from "./employee";
import { TeachingTimePeriod } from "./teaching-time-period";

export type TimetablePeriod = {
  id: number;
  timetableId: number;
  dayOfWeek: string;
  subjectId: number;
  employeeId: number;
  teachingTimePeriodId: number;
  subject: Subjects;
  employee: Employee;
  teachingTimePeriod: TeachingTimePeriod;
  createdAt: string;
  updatedAt: string;
};
