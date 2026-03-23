"use client"
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { CreateSchoolFunctionReq, SchoolFunctionsAPI } from "@/services/school-function";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { group } from "console";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import * as yup from "yup";

const schema = yup.object({
    name: yup.string().required("School Function is required."),
    groupName: yup.string().required("Group Name is required."),
    functionCode: yup.string().required("Function Code is required."),
})
type IFormInput = yup.InferType<typeof schema>;

type AddSchoolFunctionProps = {
    open?: boolean;
    onClose: () => void;
    onCreateSuccess?: () => void;
};
export default function AddSchoolFunction({
    open = false,
    onClose,
    onCreateSuccess
}: AddSchoolFunctionProps) {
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
            const reqData: CreateSchoolFunctionReq = {
                name: formData.name,
                groupName: formData.groupName,
                functionCode: formData.functionCode,
            }
            const res = await SchoolFunctionsAPI.create(reqData);
            setSnackbar({
                open: true,
                text: res.message || "School Function is successfully created.",
                type: "success"
            })
            reset();
            onCreateSuccess?.();
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to create School Function",
                error,
            })
        } finally {
            setOpenOverlayLoading(false)
        }
    };
    return (
        <FormDialog
            open={open}
            title="School Function"
            subTitle="Fill new school function information"
            onSubmit={handleSubmit(onSubmit)}
            onClose={onClose}
            openOverlayLoading={openOverlayLoading}
            snackbar={snackbar}
            onCloseSnackbar={() => setSnackbar({ open: false })}
        >
            <FormTextInput
                name="name"
                control={control}
                label="Name"
            />
            <FormTextInput
                name="groupName"
                control={control}
                label="Group Name"
            />
            <FormTextInput
                name="functionCode"
                control={control}
                label="Function Code"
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

