"use client"
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { FeeTypesAPI, GetFeeTypesDetailRes, UpdateFeeTypesReq } from "@/services/fee-type";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import useSWR from "swr";
import * as yup from "yup";

const schema = yup.object({
    name: yup.string().required("Fee Name is required")
})
type IFormInput = yup.InferType<typeof schema>;

type UpdateFeesNameTypeProps = {
    open?: boolean;
    onClose?: () => void
    feeNameId?: number | null;
    onUpdateSuccess?: () => void;
}
export default function UpdateFeesName({
    open = false,
    onClose,
    onUpdateSuccess,
    feeNameId
}: UpdateFeesNameTypeProps) {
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

    const { data: feeName, isLoading } = useSWR<GetFeeTypesDetailRes>(
        `/api/fee-types/${feeNameId}`,
        feeNameId ? () => FeeTypesAPI.getById(feeNameId) : null,
    );

    useEffect(() => {
        if (feeName && open) {
            reset({
                name: feeName.name,
            });
        }
    }, [feeName, open, reset]);
    const onSubmit: SubmitHandler<IFormInput> = async (fromData) => {
        try {
            if (feeNameId) {
                setOpenOverlayLoading(true)
                const reqData: UpdateFeeTypesReq = {
                    name: fromData.name
                }
                const res = await FeeTypesAPI.update(feeNameId, reqData)
                setSnackbar({
                    open: true,
                    text: res.message || "Fee Name is successfully updated.",
                    type: "success",
                });
                onUpdateSuccess?.();
                onClose?.();
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to update Fee Name.",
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
            title="Fee Name"
            subTitle="Update fee name information"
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
                label="Fee Name"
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