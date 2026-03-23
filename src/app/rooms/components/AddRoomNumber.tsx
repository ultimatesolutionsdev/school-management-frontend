"use client";

import { FormDialog, FormTextInput, ErrorMessage } from "@/components";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState } from "react";
import { RoomAPI, CreateRoomReq } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  name: yup.string().required("Room Number is required"),
  floor: yup.string().optional(),
  building: yup.string().optional(),
});

type IFormInput = yup.InferType<typeof schema>;

type AddRoomProps = {
  open?: boolean;
  onClose?: () => void;
  onCreateSuccess?: () => void;
};

export default function AddRoomNumber({
  open = false,
  onClose,
  onCreateSuccess,
}: AddRoomProps) {
  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IFormInput>({
    resolver: yupResolver(schema),

    defaultValues: {
      name: "",
      floor: undefined,
      building: undefined,
    },
  });

  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });

  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);

  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      setOpenOverlayLoading(true);
      const reqData: CreateRoomReq = {
        name: formData.name,
        floor: formData.floor || null,
        building: formData.building || null,
      };
      const res = await RoomAPI.create(reqData);
      setSnackbar({
        open: true,
        text: res.message || "Room is successfully created.",
        type: "success",
      });
      reset();
      onCreateSuccess?.();
    } catch (error) {
      setErrMsg({ open: true, title: "Failed to create room", error });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Room"
      subTitle="Fill new room information"
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
      openOverlayLoading={openOverlayLoading}
      snackbar={snackbar}
      onCloseSnackbar={() => {
        setSnackbar({ open: false });
      }}
    >
      <FormTextInput name="name" control={control} label="Room No." />

      <FormTextInput
        name="floor"
        control={control}
        label="Floor No."
        optional
      />

      <FormTextInput
        name="building"
        control={control}
        label="Building No."
        optional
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
