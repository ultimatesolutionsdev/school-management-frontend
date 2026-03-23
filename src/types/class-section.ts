import { AcademicYear } from "./academic-year";
import { Employee } from "./employee";
import { Grade } from "./grade";
import { Room } from "./room";

export type ClassSection = {
  id: number;
  gradeId: number;
  teacherId: number;
  roomId: number;
  academicYearId: number;
  academicYear: AcademicYear;
  grade: Grade;
  teacher: Employee;
  room: Room;
  className: string;
  capacity: number;
};
