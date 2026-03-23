"use client"
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { CreateFeeTypesReq, FeeTypesAPI } from "@/services/fee-type";
import { PositionAPI } from "@/services/position/position.api";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import * as yup from "yup";

const schema = yup.object({
    name: yup.string().required("Position is required.")
})
type IFormInput = yup.InferType<typeof schema>;

type AddPositionProps = {
    open?: boolean;
    onClose: () => void;
    onCreateSuccess?: () => void;
};
export default function AddPosition({
    open = false,
    onClose,
    onCreateSuccess
}: AddPositionProps) {
    const {
        reset,
        control,
        handleSubmit,
        formState: { errors }
    } = useForm<IFormInput>({
        resolver: yupResolver(schema),
        defaultValues: {
            name: "",
        },
    });
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            const reqData: CreateFeeTypesReq = {
                name: formData.name,
            }
            const res = await PositionAPI.create(reqData);
            setSnackbar({
                open: true,
                text: res.message || "Position is successfully created.",
                type: "success"
            })
            reset();
            onCreateSuccess?.();
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to create Position",
                error,
            })
        } finally {
            setOpenOverlayLoading(false)
        }
    };
    return (
        <FormDialog
            open={open}
            title="Position"
            subTitle="Fill new position information"
            onSubmit={handleSubmit(onSubmit)}
            onClose={onClose}
            openOverlayLoading={openOverlayLoading}
            snackbar={snackbar}
            onCloseSnackbar={() => setSnackbar({ open: false })}
        >
            <FormTextInput
                name="name"
                control={control}
                label="Position Name"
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

