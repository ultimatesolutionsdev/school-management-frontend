"use client";

import {
  FormDialog,
  FormAutocomplete,
  FormTextInput,
  ErrorMessage,
} from "@/components";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { classSectionSchema, IFormInput } from "../schema/ClassSectionSchema";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import {
  ClassSectionAPI,
  UpdateClassSectionReq,
} from "@/services/class-sections";
import { useClassSectionOptions } from "../hooks/useClassSectionOptions";

type UpdateClassSectionProps = {
  open?: boolean;
  onClose: () => void;
  classSectionId?: number | null;
  onUpdateSuccess?: () => void;
};

const UpdateClassSection = ({
  open = false,
  onClose,
  classSectionId,
  onUpdateSuccess,
}: UpdateClassSectionProps) => {
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const {
    academicYearsOptions,
    teacherOptions,
    roomOptions,
    gradeOptions,
    isLoading: optionsLoading,
  } = useClassSectionOptions();

  const { reset, control, handleSubmit } = useForm<IFormInput>({
    defaultValues: {
      className: "",
      academicYear: undefined,
      teacher: undefined,
      room: undefined,
      grade: undefined,
      capacity: 0,
    },
    resolver: yupResolver(classSectionSchema),
  });

  // Get ClassSection Detail
  const {
    data: classSection,
    isLoading,
    mutate,
  } = useSWR(
    classSectionId ? `/api/class-sections/${classSectionId}` : null,
    classSectionId ? () => ClassSectionAPI.getById(classSectionId) : null,
  );

  useEffect(() => {
    if (classSection && open) {
      const academicYearOption = academicYearsOptions.find(
        (academicYear) => academicYear.value === classSection.academicYear.id,
      );
      const teacherOption = teacherOptions.find(
        (teacher) => teacher.value === classSection.teacher.id,
      );
      const roomOption = roomOptions.find(
        (room) => room.value === classSection.room.id,
      );
      const gradeOption = gradeOptions.find(
        (grade) => grade.value === classSection.grade.id,
      );
      reset({
        academicYear: academicYearOption || undefined,
        teacher: teacherOption || undefined,
        room: roomOption || undefined,
        grade: gradeOption || undefined,
        className: classSection.className,
        capacity: classSection.capacity,
      });
    }
  }, [
    classSection,
    reset,
    open,
    academicYearsOptions,
    teacherOptions,
    roomOptions,
    gradeOptions,
  ]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true);
      const reqData: UpdateClassSectionReq = {
        academicYearId: formData.academicYear.value,
        teacherId: formData.teacher.value,
        roomId: formData.room.value,
        gradeId: formData.grade.value,
        className: formData.className,
        capacity: formData.capacity,
      };
      const res = await ClassSectionAPI.update(classSectionId!, reqData);
      setSnackbar({
        open: true,
        text: res.message || "Class section is successfully updated.",
        type: "success",
      });
      mutate();
      onUpdateSuccess?.();
      onClose?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to update Class section",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      formType="update"
      open={open}
      title="Update ClassSection"
      subTitle="Update classSection information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      openLoading={isLoading || optionsLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
    >
      <FormAutocomplete
        name="academicYear"
        control={control}
        label="AcademicYear"
        options={academicYearsOptions}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value?.value}
        placeholder="please choose academic Year"
      />

      <FormAutocomplete
        name="grade"
        control={control}
        label="Grade"
        options={gradeOptions}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value?.value}
        placeholder="please choose grade"
      />

      <FormAutocomplete
        name="room"
        control={control}
        label="Room"
        options={roomOptions}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value?.value}
        placeholder="please choose room"
      />

      <FormTextInput name="className" control={control} label="ClassName" />

      <FormTextInput
        name="capacity"
        control={control}
        label="Capacity(optional)"
      />

      <FormAutocomplete
        name="teacher"
        control={control}
        label="Teacher"
        options={teacherOptions}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value?.value}
        placeholder="please choose teacher"
      />

      <ErrorMessage
        open={errMsg.open}
        title={errMsg.title}
        error={errMsg.error}
        onClose={() => setErrMsg({ open: false })}
      />
    </FormDialog>
  );
};

export default UpdateClassSection;
