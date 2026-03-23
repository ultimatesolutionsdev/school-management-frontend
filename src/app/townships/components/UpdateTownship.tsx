"use client";

import {
  FormDialog,
  FormAutocomplete,
  FormTextInput,
  ErrorMessage,
} from "@/components";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import * as yup from "yup";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { TownshipAPI, CityAPI, City, UpdateTownshipReq } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

type IFormInput = yup.InferType<typeof schema>;

type UpdateTownshipProps = {
  open?: boolean;
  onClose: () => void;
  townshipId?: number | null;
  onUpdateSuccess?: () => void;
};

const schema = yup.object({
  city: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("City is required."),
  township: yup.string().required("Township is required"),
});

export default function UpdateTownship({
  open = false,
  onClose,
  townshipId,
  onUpdateSuccess,
}: UpdateTownshipProps) {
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

  const { data: cityList, isLoading: isLoadingCityList } = useSWR(
    "/api/cities",
    () => CityAPI.getList(),
  );

  const cityOptions = useMemo(() => {
    const cities = cityList || [];
    return cities.map((city: City) => ({
      value: city.id,
      label: city.name,
    }));
  }, [cityList]);

  const {
    data: township,
    isLoading,
    mutate,
  } = useSWR(
    townshipId ? `/api/townships/${townshipId}` : null,
    townshipId ? () => TownshipAPI.getById(townshipId) : null,
  );

  useEffect(() => {
    if (township && open) {
      const cityOption = cityOptions.find(
        (city) => city.value === township.cityId,
      );
      reset({
        city: cityOption || undefined,
        township: township.name,
      });
    }
  }, [township, reset, open, cityOptions]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    if (!townshipId) return;
    try {
      setOpenOverlayLoading(true);
      const reqData: UpdateTownshipReq = {
        cityId: formData.city.value,
        name: formData.township,
      };
      const res = await TownshipAPI.update(townshipId, reqData);
      setSnackbar({
        open: true,
        text: res.message || "Township is successfully updated",
        type: "success",
      });
      mutate();
      onUpdateSuccess?.();
      onClose?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to update Township",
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
      title="Update Township"
      subTitle="Update township information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
      openLoading={isLoading || isLoadingCityList}
    >
      <FormAutocomplete
        name="city"
        control={control}
        label="City"
        options={cityOptions}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value?.value}
        placeholder="Choose a city"
      />

      <FormTextInput
        name="township"
        control={control}
        label="Township"
        placeholder="Enter township name"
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
