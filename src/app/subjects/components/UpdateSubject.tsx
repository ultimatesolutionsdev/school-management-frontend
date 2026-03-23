"use client";
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { SubjectAPI, GetSubjectDetailRes, UpdateSubjectReq } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  subjectName: yup.string().required("Subject Name is required"),
  subjectCode: yup.string().required("Subject Code is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type UpdateSubjectProps = {
  open?: boolean;
  onClose?: () => void;
  subjectId?: number | null;
  onUpdateSuccess?: () => void;
};

export default function UpdateSubject({
  open = false,
  onClose,
  subjectId,
  onUpdateSuccess,
}: UpdateSubjectProps) {
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IFormInput>({
    resolver: yupResolver(schema),
  });

  const { data: subject, isLoading } = useSWR<GetSubjectDetailRes>(
    `/api/subjects/${subjectId}`,
    subjectId ? () => SubjectAPI.getById(subjectId) : null,
  );

  useEffect(() => {
    if (subject && open) {
      reset({
        subjectName: subject.subjectName,
        subjectCode: subject.subjectCode,
      });
    }
  }, [subject, open]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    if (!subjectId) return;
    try {
      setOpenOverlayLoading(true);
      const reqData: UpdateSubjectReq = {
        subjectName: formData.subjectName,
        subjectCode: formData.subjectCode,
      };
      const res = await SubjectAPI.update(subjectId, reqData);
      setSnackbar({
        open: true,
        text: res.message || "Subject is successfully updated.",
        type: "success",
      });
      onUpdateSuccess?.();
      onClose?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to update Subject.",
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
      title="Subject"
      subTitle="Update subject information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
      openLoading={isLoading}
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
