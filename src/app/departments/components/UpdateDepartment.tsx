"use client";

import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useEffect, useState } from "react";
import useSWR from "swr";
import {
  DepartmentAPI,
  GetDepartmentDetailRes,
  UpdateDepartmentReq,
} from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  department: yup.string().required("Department is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type UpdateDepartmentProps = {
  open?: boolean;
  onClose?: () => void;
  departmentId?: number | null;
  onUpdateSuccess?: () => void;
};

export default function UpdateDepartment({
  open = false,
  onClose,
  departmentId,
  onUpdateSuccess,
}: UpdateDepartmentProps) {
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

  const { data: department, isLoading } = useSWR<GetDepartmentDetailRes>(
    `/api/academic-years/${departmentId}`,
    departmentId ? () => DepartmentAPI.getById(departmentId) : null,
  );

  useEffect(() => {
    if (department && open) {
      reset({
        department: department.name,
      });
    }
  }, [department, open]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      if (departmentId) {
        setOpenOverlayLoading(true);
        const reqData: UpdateDepartmentReq = {
          name: formData.department,
        };
        const res = await DepartmentAPI.update(departmentId, reqData);
        setSnackbar({
          open: true,
          text: res.message || "Department is successfully updated.",
          type: "success",
        });
        onUpdateSuccess?.();
        onClose?.();
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to update department.",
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
      title="Department"
      subTitle="Update department information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
      openLoading={isLoading}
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
