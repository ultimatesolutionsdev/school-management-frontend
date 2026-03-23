"use client";
import {
  ErrorMessage,
  FormDatePicker,
  FormDialog,
  FormTextInput,
} from "@/components";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState } from "react";
import { AcademicYearAPI, CreateAcademicYearReq } from "@/services";
import { title } from "process";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { formatDate } from "@/utils";

// Optional Declaration Example
// const schema = yup.object({
//   academicYear: yup.string().optional(),
//   startDate: yup.string().optional(),
//   endDate: yup.string().optional(),
// });

const schema = yup.object({
  academicYear: yup.string().required("Academic Year is required"),
  startDate: yup.string().required("Start Date is required"),
  endDate: yup.string().required("End Date is required"),
});
type IFormInput = yup.InferType<typeof schema>;

type AddAcademicYearProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

export default function AddAcademicYear({
  open = false,
  onClose,
  onCreateSuccess,
}: AddAcademicYearProps) {
  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IFormInput>({
    resolver: yupResolver(schema),
    defaultValues: {
      academicYear: "",
      startDate: undefined,
      endDate: undefined,
    },
  });
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true);
      const reqData: CreateAcademicYearReq = {
        name: formData.academicYear,
        startDate: formatDate({
          date: formData.startDate,
          format: "YYYY-MM-DD",
        }),
        endDate: formatDate({
          date: formData.endDate,
          format: "YYYY-MM-DD",
        }),
      };
      const res = await AcademicYearAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "Academic year is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to create Academic Year.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Academic Year"
      subTitle="Fill new academic year information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
    >
      <FormTextInput
        name="academicYear"
        control={control}
        label="Academic Year"
      />
      <FormDatePicker name="startDate" control={control} label="Start Date" />
      <FormDatePicker name="endDate" control={control} label="End Date" />
      <ErrorMessage
        open={errMsg.open}
        error={errMsg.error}
        title={errMsg.title}
        onClose={() => setErrMsg({ open: false })}
      />
    </FormDialog>
  );
}
