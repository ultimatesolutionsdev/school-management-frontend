"use client";

import { FormDialog, FormTextInput, ErrorMessage } from "@/components";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState, useEffect } from "react";
import useSWR from "swr";
import { RoomAPI, UpdateRoomReq, GetRoomDetailRes } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";

const schema = yup.object({
  name: yup.string().required("Room No. is required"),
  floor: yup.string().optional(),
  building: yup.string().optional(),
});

type IFormInput = yup.InferType<typeof schema>;

type UpdateRoomProps = {
  open?: boolean;
  onClose?: () => void;
  roomId?: number | null;
  onUpdateSuccess?: () => void;
};
export default function UpdateRoomNumber({
  open = false,
  onClose,
  roomId,
  onUpdateSuccess,
}: UpdateRoomProps) {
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
      floor: undefined,
      building: undefined,
    },
  });

  const { data: room, isLoading } = useSWR<GetRoomDetailRes>(
    `/api/rooms/${roomId}`,
    roomId ? () => RoomAPI.getById(roomId) : null,
  );

  useEffect(() => {
    if (room && open) {
      reset({
        name: room.name,
        floor: room.floor || undefined,
        building: room.building || undefined,
      });
    }
  }, [room, open]);

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    try {
      if (roomId) {
        setOpenOverlayLoading(true);
        const reqData: UpdateRoomReq = {
          name: formData.name,
          floor: formData.floor || null,
          building: formData.building || null,
        };
        const res = await RoomAPI.update(roomId, reqData);
        setSnackbar({
          open: true,
          text: res.message || "Room is successfully updated.",
          type: "success",
        });
        onUpdateSuccess?.();
        onClose?.();
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to update Room.",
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
      title="Room"
      subTitle="Update room information"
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
