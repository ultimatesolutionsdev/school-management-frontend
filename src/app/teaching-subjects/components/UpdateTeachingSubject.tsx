"use client";

import {
  FormDialog,
  FormAutocomplete,
  FormCheckboxGroup,
  ErrorMessage,
  SnackbarMessage,
} from "@/components";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useEffect, useState, useMemo } from "react";
import { TeachingSubjectAPI, UpdateTeachingSubjectReq } from "@/services";
import { AcademicYearAPI, GradeAPI, SubjectAPI } from "@/services";
import {
  ErrorMessageType,
  SnackbarDataType,
  AcademicYear,
  Grade,
  Subject,
} from "@/types";
import useSWR from "swr";

const formSchema = yup.object({
  academicYear: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .required("Academic Year is required"),
  grade: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .required("Grade is required"),
  teachingPlanSubjects: yup
    .array()
    .of(yup.number().required())
    .default([])
    .min(1, "At least one subject is required")
    .required(),
});

type FormValues = yup.InferType<typeof formSchema>;

type UpdateTeachingSubjectProps = {
  open?: boolean;
  onClose?: () => void;
  teachingSubjectId?: number | null;
  onUpdateSuccess?: () => void;
};

export default function UpdateTeachingSubject({
  open = false,
  onClose,
  teachingSubjectId,
  onUpdateSuccess,
}: UpdateTeachingSubjectProps) {
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
  const [loading, setLoading] = useState(false);

  // Fetch data from APIs
  const { data: academicYearList, isLoading: isLoadingAcademicYears } = useSWR(
    "/api/academic-years",
    () => AcademicYearAPI.getList(),
  );

  const { data: gradeList, isLoading: isLoadingGrades } = useSWR(
    "/api/grades",
    () => GradeAPI.getList(),
  );

  const { data: subjectList, isLoading: isLoadingSubjects } = useSWR(
    "/api/subjects",
    () => SubjectAPI.getList(),
  );

  // Convert API data to options format
  const academicYearOptions = useMemo(() => {
    const years = academicYearList || [];
    return years.map((year: AcademicYear) => ({
      value: year.id,
      label: year.name,
    }));
  }, [academicYearList]);

  const gradeOptions = useMemo(() => {
    const grades = gradeList || [];
    return grades.map((grade: Grade) => ({
      value: grade.id,
      label: grade.name,
    }));
  }, [gradeList]);

  const subjectOptions = useMemo(() => {
    const subjects = subjectList || [];
    return subjects.map((subject: Subject) => ({
      value: subject.id,
      label: subject.subjectName,
    }));
  }, [subjectList]);

  const { control, handleSubmit, setValue } = useForm<FormValues>({
    resolver: yupResolver(formSchema),
    defaultValues: {
      academicYear: undefined,
      grade: undefined,
      teachingPlanSubjects: [],
    },
  });

  // Load teaching subject data when ID changes
  useEffect(() => {
    if (!teachingSubjectId || !open) return;

    const loadTeachingSubject = async () => {
      try {
        setLoading(true);
        const data = await TeachingSubjectAPI.getById(teachingSubjectId);

        setValue("academicYear", {
          value: data.academicYearId,
          label:
            academicYearOptions.find((opt) => opt.value === data.academicYearId)
              ?.label || "",
        });
        setValue("grade", {
          value: data.gradeId,
          label:
            gradeOptions.find((opt) => opt.value === data.gradeId)?.label || "",
        });
        setValue(
          "teachingPlanSubjects",
          data.teachingPlanSubjects.map((tp) => tp.subjectId),
        );
      } catch (error) {
        setErrMsg({
          open: true,
          title: "Failed to load teaching subject",
          error,
        });
      } finally {
        setLoading(false);
      }
    };

    loadTeachingSubject();
  }, [teachingSubjectId, open, setValue]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    if (!teachingSubjectId) return;

    try {
      const reqData: UpdateTeachingSubjectReq = {
        academicYearId: data.academicYear.value,
        gradeId: data.grade.value,
        teachingPlanSubjects: data.teachingPlanSubjects.map(
          (subjectId: number) => ({
            subjectId,
          }),
        ),
      };

      const res = await TeachingSubjectAPI.update(teachingSubjectId, reqData);

      setSnackbar({
        open: true,
        text: res.message || "Teaching subject updated successfully",
        type: "success",
      });
      onUpdateSuccess?.();
      onClose?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to update teaching subject",
        error,
      });
    }
  };

  return (
    <FormDialog
      formType="update"
      open={open}
      title="Teaching Subject"
      subTitle="Update teaching subjects information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
    >
      <FormAutocomplete
        name="academicYear"
        control={control}
        label="Academic Year"
        options={academicYearOptions}
        placeholder="Please choose academic year"
        getOptionLabel={(option) => option?.label || ""}
        isOptionEqualToValue={(option, value) => option?.value === value?.value}
      />

      <FormAutocomplete
        name="grade"
        control={control}
        label="Grade"
        options={gradeOptions}
        placeholder="Please choose grade"
        getOptionLabel={(option) => option?.label || ""}
        isOptionEqualToValue={(option, value) => option?.value === value?.value}
      />

      <FormCheckboxGroup
        name="teachingPlanSubjects"
        control={control}
        label="Teaching Subjects"
        options={subjectOptions}
      />
      <ErrorMessage
        open={errMsg.open}
        title={errMsg.title}
        error={errMsg.error}
        onClose={() => setErrMsg({ open: false })}
      />
      <SnackbarMessage
        snackbar={snackbar}
        handleOnClose={() => setSnackbar({ open: false })}
      />
    </FormDialog>
  );
}
