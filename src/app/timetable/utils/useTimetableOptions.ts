/* eslint-disable react-hooks/preserve-manual-memoization */
import { AcademicYearAPI, EmployeeAPI, SubjectAPI } from "@/services";
import { ClassSectionAPI } from "@/services/class-sections";
import { AcademicYear, Employee, Subject } from "@/types";
import { ClassSection } from "@/types/class-section";
import { useMemo } from "react";
import useSWR from "swr";

export const useTimetableOptions = () => {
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

  // For Class Select
  const { data: classLists, isLoading: isLoadingClassList } = useSWR(
    "/api/class-sections",
    () => ClassSectionAPI.getList(),
  );

  const classOptions = useMemo(() => {
    const classes = classLists || [];
    return classes.map((classSection: ClassSection) => ({
      value: classSection.id,
      label: `${classSection.className} - ${classSection.room.name} - ${classSection.grade.name}`,
    }));
  }, [classLists]);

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

  // For Subject Select
  const { data: subjectLists, isLoading: isLoadingSubjectList } = useSWR(
    "/api/subjects",
    () => SubjectAPI.getList(),
  );

  const subjectsOptions = useMemo(() => {
    const subjects = subjectLists || [];
    return subjects.map((subject: Subject) => ({
      value: subject.id,
      label: subject.subjectName,
    }));
  }, [subjectLists]);

  return {
    academicYearsOptions,
    classOptions,
    teacherOptions,
    classData: classLists,
    subjectsOptions,
    isLoading:
      isLoadingAcademicYearList ||
      isLoadingClassList ||
      isLoadingTeacherList ||
      isLoadingSubjectList,
  };
};
