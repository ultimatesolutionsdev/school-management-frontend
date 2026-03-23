"use client";

import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState } from "react";
import { DepartmentAPI, CreateDepartmentReq } from "@/services";
import { title } from "process";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  department: yup.string().required("Department is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type AddDepartmentProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

export default function AddDepartment({
  open = false,
  onClose,
  onCreateSuccess,
}: AddDepartmentProps) {
  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IFormInput>({
    resolver: yupResolver(schema),
  });

  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true);
      const reqData: CreateDepartmentReq = {
        name: formData.department,
      };
      const res = await DepartmentAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "Department is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to create Department.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Department"
      subTitle="Fill new Department information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
    >
      <FormTextInput name="department" control={control} label="Department" />
      <ErrorMessage
        open={errMsg.open}
        error={errMsg.error}
        title={errMsg.title}
        onClose={() => setErrMsg({ open: false })}
      />
    </FormDialog>
  );
}
