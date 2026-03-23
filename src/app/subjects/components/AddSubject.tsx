"use client";

import { ErrorMessage, FormTextInput, FormDialog } from "@/components";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState } from "react";
import { SubjectAPI, CreateSubjectReq } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  subjectName: yup.string().required("Subject Name is required"),
  subjectCode: yup.string().required("Subject Code is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type AddSubjectProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

export default function AddSubject({
  open = false,
  onClose,
  onCreateSuccess,
}: AddSubjectProps) {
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
      const reqData: CreateSubjectReq = {
        subjectName: formData.subjectName,
        subjectCode: formData.subjectCode,
      };
      const res = await SubjectAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "Subject is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to create Subject.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Subject"
      subTitle="Fill new subject information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
    >
      <FormTextInput name="subjectName" control={control} label="Subject" />
      <FormTextInput
        name="subjectCode"
        control={control}
        label="Subject Code"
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
