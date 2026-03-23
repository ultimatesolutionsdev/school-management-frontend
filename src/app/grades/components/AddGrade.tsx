"use client";

import { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { CreateGradeReq, GradeAPI } from "@/services/grade";

const schema = yup.object({
  name: yup.string().required("Grade is required.")
})

type IFormInput = yup.InferType<typeof schema>;

type AddGradeProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

export default function AddGrade({
  open = false,
  onClose,
  onCreateSuccess,
}: AddGradeProps) {
  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IFormInput>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
    },
  });
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true)
      const reqData: CreateGradeReq = {
        name: formData.name,
      }
      const res = await GradeAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "Grade is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to create Grade.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Grade"
      subTitle="Fill new grade information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
    >
      <FormTextInput
        name="name"
        control={control}
        label="Grade"
      />
      <ErrorMessage
        open={errMsg.open}
        error={errMsg.error}
        title={errMsg.title}
        onClose={() => setErrMsg({ open: false })}
      />
    </FormDialog>
  );

}
