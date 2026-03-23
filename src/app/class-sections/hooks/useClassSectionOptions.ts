import useSWR from "swr";
import { useMemo } from "react";
import { AcademicYear, Employee, Grade, Room } from "@/types";
import { AcademicYearAPI, EmployeeAPI, GradeAPI, RoomAPI } from "@/services";

export const useClassSectionOptions = () => {
  // For Academic Year Select
  const { data: academicYearLists, isLoading: isLoadingAcademicYearList } =
    useSWR("/api/academic-years", () => AcademicYearAPI.getList());

  const academicYearsOptions = useMemo(() => {
    const academicYears = academicYearLists || [];
    return academicYears.map((academicYear: AcademicYear) => ({
      value: academicYear.id,
      label: academicYear.name,
    }));
  }, [academicYearLists]);

  // For Teacher Select
  const { data: teacherLists, isLoading: isLoadingTeacherList } = useSWR(
    "/api/employees",
    () => EmployeeAPI.getList(),
  );

  const teacherOptions = useMemo(() => {
    const teachers = teacherLists || [];
    return teachers.map((teacher: Employee) => ({
      value: teacher.id,
      label: teacher.name,
    }));
  }, [teacherLists]);

  // For Room Select
  const { data: roomLists, isLoading: isLoadingRoomList } = useSWR(
    "/api/rooms",
    () => RoomAPI.getList(),
  );

  const roomOptions = useMemo(() => {
    const rooms = roomLists || [];
    return rooms.map((room: Room) => ({
      value: room.id,
      label: room.name,
    }));
  }, [roomLists]);

  // For Grade Select
  const { data: gradeLists, isLoading: isLoadingGradeList } = useSWR(
    "/api/grades",
    () => GradeAPI.getList(),
  );

  const gradeOptions = useMemo(() => {
    const grades = gradeLists || [];
    return grades.map((grade: Grade) => ({
      value: grade.id,
      label: grade.name,
    }));
  }, [gradeLists]);

  return {
    academicYearsOptions,
    teacherOptions,
    roomOptions,
    gradeOptions,
    isLoading: 
      isLoadingAcademicYearList ||
      isLoadingTeacherList ||
      isLoadingRoomList ||
      isLoadingGradeList,
  };
};
