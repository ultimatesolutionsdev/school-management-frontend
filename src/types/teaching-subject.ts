export type TeachingSubject = {
  id: number;
  academicYearId: number;
  gradeId: number;
  teachingPlanSubjects: TeachingPlanSubject[];
};

export type TeachingPlanSubject = {
  subjectId: number;
};
