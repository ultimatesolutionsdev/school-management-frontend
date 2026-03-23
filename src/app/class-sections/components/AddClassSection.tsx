"use client";

import {
  FormDialog,
  FormAutocomplete,
  FormTextInput,
  ErrorMessage,
} from "@/components";
import {
  ClassSectionAPI,
  CreateClassSectionReq,
} from "@/services/class-sections";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { classSectionSchema, IFormInput } from "../schema/ClassSectionSchema";
import { useClassSectionOptions } from "../hooks/useClassSectionOptions";

type AddClassSectionProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

const AddClassSection = ({
  open = false,
  onClose,
  onCreateSuccess,
}: AddClassSectionProps) => {
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const {
    academicYearsOptions,
    teacherOptions,
    roomOptions,
    gradeOptions,
    isLoading,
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

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true);
      const reqData: CreateClassSectionReq = {
        academicYearId: formData.academicYear.value,
        teacherId: formData.teacher.value,
        roomId: formData.room.value,
        gradeId: formData.grade.value,
        className: formData.className,
        capacity: formData.capacity,
      };
      const res = await ClassSectionAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "Class section is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to create Class section",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Add ClassSection"
      subTitle="Fill new classSection information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      openLoading={isLoading}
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

export default AddClassSection;
