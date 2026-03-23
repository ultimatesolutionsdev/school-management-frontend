import { AcademicYear, Employee, Grade, Room } from "@/types";

export type CreateClassSectionReq = {
  academicYearId: number;
  gradeId: number;
  roomId: number;
  className: string;
  capacity: number;
  teacherId: number;
};

export type UpdateClassSectionReq = {
  academicYearId: number;
  gradeId: number;
  roomId: number;
  className: string;
  capacity: number;
  teacherId: number;
};

export type GetClassSectionListRes = {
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
}[];

export type GetClassSectionDetailRes = {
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
