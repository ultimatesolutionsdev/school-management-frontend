"use client";

import { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { FormDialog, FormTextInput, ErrorMessage } from "@/components";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { GetGradeDetailRes, GradeAPI, UpdateGradeReq } from "@/services/grade";
import useSWR from "swr";

const schema = yup.object({
  name: yup.string().required("Grade is required.")
})

type IFormInput = yup.InferType<typeof schema>;

type UpdateGradeProps = {
  open?: boolean;
  onClose?: () => void;
  gradeId?: number | null;
  onUpdateSuccess?: () => void;
};

export default function UpdateGrade({
  open = false,
  onClose,
  gradeId,
  onUpdateSuccess,
}: UpdateGradeProps) {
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
  const {
    data: grade,
    isLoading,
    mutate
  } = useSWR<GetGradeDetailRes>(
    `/api/grades/${gradeId}`,
    gradeId ? () => GradeAPI.getById(gradeId) : null,
  );
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  useEffect(() => {
    if (grade && open) {
      reset({
        name: grade.name,
      });
    }
  }, [grade, open, reset]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      if (gradeId) {
        setOpenOverlayLoading(true)
        const reqData: UpdateGradeReq = {
          name: formData.name,
        }
        const res = await GradeAPI.update(gradeId, reqData);
        setSnackbar({
          open: true,
          text: res.message || "Grade is successfully updated.",
          type: "success",
        });
        mutate();
        onUpdateSuccess?.();
        onClose?.();
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to update Grade.",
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
      title="Grade"
      subTitle="Update grade information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
      openLoading={isLoading}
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
