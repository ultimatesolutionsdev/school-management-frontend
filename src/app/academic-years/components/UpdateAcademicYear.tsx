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
import { useEffect, useState } from "react";
import useSWR from "swr";
import {
  AcademicYearAPI,
  GetAcademicYearDetailRes,
  UpdateAcademicYearReq,
} from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { formatDate } from "@/utils";

const schema = yup.object({
  academicYear: yup.string().required("Academic Year is required"),
  startDate: yup.string().required("Start Date is required"),
  endDate: yup.string().required("End Date is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type UpdateAcademicYearProps = {
  open?: boolean;
  onClose?: () => void;
  academicYearId?: number | null;
  onUpdateSuccess?: () => void;
};
export default function UpdateAcademicYear({
  open = false,
  onClose,
  academicYearId,
  onUpdateSuccess,
}: UpdateAcademicYearProps) {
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
    defaultValues: {
      academicYear: "",
      startDate: undefined,
      endDate: undefined,
    },
  });

  const { data: academicYear, isLoading } = useSWR<GetAcademicYearDetailRes>(
    `/api/academic-years/${academicYearId}`,
    academicYearId ? () => AcademicYearAPI.getById(academicYearId) : null,
  );

  useEffect(() => {
    if (academicYear && open) {
      reset({
        academicYear: academicYear.name,
        startDate: academicYear.startDate,
        endDate: academicYear.endDate,
      });
    }
  }, [academicYear, open, reset]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      if (academicYearId) {
        setOpenOverlayLoading(true);
        const reqData: UpdateAcademicYearReq = {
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
        const res = await AcademicYearAPI.update(academicYearId, reqData);
        setSnackbar({
          open: true,
          text: res.message || "Academic year is successfully updated.",
          type: "success",
        });
        onUpdateSuccess?.();
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to update Academic Year.",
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
      title="Academic Year"
      subTitle="Update academic year information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
      openLoading={isLoading}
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
