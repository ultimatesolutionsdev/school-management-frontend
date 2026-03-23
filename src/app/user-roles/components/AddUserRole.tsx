"use client"
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { CreateUserRolesReq, UserRolesAPI } from "@/services/user-role";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import * as yup from "yup";

const schema = yup.object({
    name: yup.string().required("User Role is required.")
})
type IFormInput = yup.InferType<typeof schema>;

type AddUserRoleProps = {
    open?: boolean;
    onClose: () => void;
    onCreateSuccess?: () => void;
};
export default function AddUserRole({
    open = false,
    onClose,
    onCreateSuccess
}: AddUserRoleProps) {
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
            const reqData: CreateUserRolesReq = {
                name: formData.name,
            }
            const res = await UserRolesAPI.create(reqData);
            setSnackbar({
                open: true,
                text: res.message || "User Role is successfully created.",
                type: "success"
            })
            reset();
            onCreateSuccess?.();
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to create User Role",
                error,
            })
        } finally {
            setOpenOverlayLoading(false)
        }
    };
    return (
        <FormDialog
            open={open}
            title="User Role"
            subTitle="Fill new user role information"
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
            <ErrorMessage
                open={errMsg.open}
                error={errMsg.error}
                title={errMsg.title}
                onClose={() => setErrMsg({ open: false })}
            />
        </FormDialog>
    )
}

