"use client"
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { GetUserRolesDetailRes, UpdateUserRolesReq, UserRolesAPI } from "@/services/user-role";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import useSWR from "swr";
import * as yup from "yup";

const schema = yup.object({
    name: yup.string().required("User Role is required")
})
type IFormInput = yup.InferType<typeof schema>;

type UpdateUserRoleTypeProps = {
    open?: boolean;
    onClose?: () => void
    userRoleId?: number | null;
    onUpdateSuccess?: () => void;
}
export default function UpdateUserRole({
    open = false,
    onClose,
    onUpdateSuccess,
    userRoleId
}: UpdateUserRoleTypeProps) {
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

    const { data: userRole, isLoading } = useSWR<GetUserRolesDetailRes>(
        `/api/user-roles/${userRoleId}`,
        userRoleId ? () => UserRolesAPI.getById(userRoleId) : null,
    );

    useEffect(() => {
        if (userRole && open) {
            reset({
                name: userRole.name,
            });
        }
    }, [userRole, open, reset]);
    const onSubmit: SubmitHandler<IFormInput> = async (fromData) => {
        try {
            if (userRoleId) {
                setOpenOverlayLoading(true)
                const reqData: UpdateUserRolesReq = {
                    name: fromData.name
                }
                const res = await UserRolesAPI.update(userRoleId, reqData)
                setSnackbar({
                    open: true,
                    text: res.message || "User Role is successfully updated.",
                    type: "success",
                });
                onUpdateSuccess?.();
                onClose?.();
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to update User Role.",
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
            title="User Role"
            subTitle="Update user role information"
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