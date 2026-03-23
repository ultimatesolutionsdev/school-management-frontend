import {
  TeachingSubject,
  TeachingPlanSubject,
  AcademicYear,
  Grade,
  Subject,
} from "@/types";

export type CreateTeachingSubjectReq = {
  academicYearId: number;
  gradeId: number;
  teachingPlanSubjects: TeachingPlanSubject[];
};

export type UpdateTeachingSubjectReq = {
  academicYearId: number;
  gradeId: number;
  teachingPlanSubjects: TeachingPlanSubject[];
};

export type GetTeachingSubjectListRes = (TeachingSubject & {
  academicYear: AcademicYear | null;
  grade: Grade | null;
  teachingPlanSubjects: (TeachingPlanSubject & {
    subject: Subject | null;
  })[];
})[];

export type GetTeachingSubjectDetailRes = TeachingSubject & {
  academicYear: AcademicYear | null;
  grade: Grade | null;
  teachingPlanSubjects: (TeachingPlanSubject & {
    subject: Subject | null;
  })[];
};
