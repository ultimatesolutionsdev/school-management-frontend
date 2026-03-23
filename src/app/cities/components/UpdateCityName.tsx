"use client";

import { FormDialog, FormTextInput, ErrorMessage } from "@/components";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState, useEffect } from "react";
import useSWR from "swr";
import { CityAPI, UpdateCityReq, GetCityDetailRes } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  name: yup.string().required("City Name is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type UpdateCityProps = {
  open?: boolean;
  onClose?: () => void;
  cityId?: number | null;
  onUpdateSuccess?: () => void;
};

export default function UpdateCityName({
  open = false,
  onClose,
  cityId,
  onUpdateSuccess,
}: UpdateCityProps) {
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
      name: "",
    },
  });

  const { data: city, isLoading } = useSWR<GetCityDetailRes>(
    `/api/cities/${cityId}`,
    cityId ? () => CityAPI.getById(cityId) : null,
  );

  useEffect(() => {
    if (city && open) {
      reset({
        name: city.name,
      });
    }
  }, [city, open]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      if (cityId) {
        setOpenOverlayLoading(true);
        const reqData: UpdateCityReq = {
          name: formData.name,
        };
        const res = await CityAPI.update(cityId, reqData);
        setSnackbar({
          open: true,
          text: res.message || "City is successfully updated.",
          type: "success",
        });
        onUpdateSuccess?.();
        onClose?.();
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to update City",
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
      title="City"
      subTitle="Update city information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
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
