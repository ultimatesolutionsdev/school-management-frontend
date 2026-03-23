"use client";

import { FormDialog, FormTextInput, ErrorMessage } from "@/components";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState } from "react";
import { CityAPI, CreateCityReq } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  name: yup.string().required("City name is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type AddCityProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

export default function AddCityName({
  open = false,
  onClose,
  onCreateSuccess,
}: AddCityProps) {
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
      const reqData: CreateCityReq = {
        name: formData.name,
      };
      const res = await CityAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "City is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({ open: true, title: "Failed to create city", error });
    } finally {
      setOpenOverlayLoading(false);
    }
  };
  return (
    <FormDialog
      open={open}
      title="City"
      subTitle="Fill new city information "
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => {
        setSnackbar({ open: false });
      }}
    >
      <FormTextInput name="name" control={control} label="City Name" />
      <ErrorMessage
        open={errMsg.open}
        error={errMsg.error}
        title={errMsg.title}
        onClose={() => setErrMsg({ open: false })}
      />
    </FormDialog>
  );
}
