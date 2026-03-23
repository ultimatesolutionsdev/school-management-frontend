"use client"
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { PositionAPI, GetPositionDetailRes, UpdatePositionReq } from "@/services/position";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import useSWR from "swr";
import * as yup from "yup";

const schema = yup.object({
    name: yup.string().required("Position is required")
})
type IFormInput = yup.InferType<typeof schema>;

type UpdatePositionProps = {
    open?: boolean;
    onClose?: () => void
    positionId?: number | null;
    onUpdateSuccess?: () => void;
}
export default function UpdatePosition({
    open = false,
    onClose,
    onUpdateSuccess,
    positionId
}: UpdatePositionProps) {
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
            name: ""
        },
    });

    const { data: position, isLoading } = useSWR<GetPositionDetailRes>(
        `/api/positions/${positionId}`,
        positionId ? () => PositionAPI.getById(positionId) : null,
    );

    useEffect(() => {
        if (position && open) {
            reset({
                name: position.name,
            });
        }
    }, [position, open, reset]);
    const onSubmit: SubmitHandler<IFormInput> = async (fromData) => {
        try {
            if (positionId) {
                setOpenOverlayLoading(true)
                const reqData: UpdatePositionReq = {
                    name: fromData.name
                }
                const res = await PositionAPI.update(positionId, reqData)
                setSnackbar({
                    open: true,
                    text: res.message || "Position is successfully updated.",
                    type: "success",
                });
                onUpdateSuccess?.();
                onClose?.();
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to update Position.",
                error,
            });
        } finally {
            setOpenOverlayLoading(false);
        }
    }
    return (
        <FormDialog
            formType="update"
            open={open}
            title="Position"
            subTitle="Update position information"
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
                label="Position"
            />
            <ErrorMessage
                open={errMsg.open}
                error={errMsg.error}
                title={errMsg.title}
                onClose={() => setErrMsg({ open: false })}
            />
        </FormDialog>
    )
}