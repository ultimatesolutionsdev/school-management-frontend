"use client"
import { ErrorMessage, FormDialog, FormTextInput } from "@/components";
import { GetSchoolFunctionsDetailRes, SchoolFunctionsAPI, UpdateSchoolFunctionReq } from "@/services/school-function";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import useSWR from "swr";
import * as yup from "yup";

const schema = yup.object({
    name: yup.string().required("School Function is required."),
    groupName: yup.string().required("Group Name is required."),
    functionCode: yup.string().required("Function Code is required."),
})

type IFormInput = yup.InferType<typeof schema>;

type UpdateSchoolFunctionProps = {
    open?: boolean;
    onClose?: () => void
    schoolFunctionId?: number | null;
    onUpdateSuccess?: () => void;
}
export default function UpdateSchoolFunction({
    open = false,
    onClose,
    onUpdateSuccess,
    schoolFunctionId
}: UpdateSchoolFunctionProps) {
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

    const { data: schoolFunction, isLoading } = useSWR<GetSchoolFunctionsDetailRes>(
        `/api/school-functions/${schoolFunctionId}`,
        schoolFunctionId ? () => SchoolFunctionsAPI.getById(schoolFunctionId) : null,
    );

    useEffect(() => {
        if (schoolFunction && open) {
            reset({
                name: schoolFunction.name,
                groupName: schoolFunction.groupName,
                functionCode: schoolFunction.functionCode,
            });
        }
    }, [schoolFunction, open, reset]);
    const onSubmit: SubmitHandler<IFormInput> = async (fromData) => {
        try {
            if (schoolFunctionId) {
                setOpenOverlayLoading(true)
                const reqData: UpdateSchoolFunctionReq = {
                    name: fromData.name,
                    groupName: fromData.groupName,
                    functionCode: fromData.functionCode,
                }
                const res = await SchoolFunctionsAPI.update(schoolFunctionId, reqData)
                setSnackbar({
                    open: true,
                    text: res.message || "School Function is successfully updated.",
                    type: "success",
                });
                onUpdateSuccess?.();
                onClose?.();
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to update School Function.",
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
            title="School Function"
            subTitle="Update school function information"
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