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
import { useState, useMemo } from "react";
import { TownshipAPI, CityAPI, CreateTownshipReq, City } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import useSWR from "swr";

type IFormInput = yup.InferType<typeof schema>;

type AddTownshipProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

const schema = yup.object({
  city: yup
    .object({
      value: yup.number().required(),
      label: yup.string().required(),
    })
    .default(null)
    .required("City is required."),
  name: yup.string().required("Township is required"),
});

export default function AddTownship({
  open = false,
  onClose,
  onCreateSuccess,
}: AddTownshipProps) {
  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IFormInput>({
    defaultValues:{
      name: "",
      city: undefined,
    },
    resolver: yupResolver(schema),
  });

  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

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

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true);
      const reqData: CreateTownshipReq = {
        cityId: formData.city.value,
        name: formData.name,
      };
      const res = await TownshipAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "Township is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to create Township",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Add Township"
      subTitle="Fill new township information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      openLoading={isLoadingCityList}
      snackbar={snackbar}
      onCloseSnackbar={() => setSnackbar({ open: false })}
    >
      <FormAutocomplete
        name="city"
        control={control}
        label="City"
        options={cityOptions}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value?.value}
        placeholder="please choose city"
      />

      <FormTextInput
        name="name"
        control={control}
        label="Township"
      />
      <ErrorMessage
        open={errMsg.open}
        title={errMsg.title}
        error={errMsg.error}
        onClose={() => setErrMsg({ open: false })}
      />
    </FormDialog>
  );
}
