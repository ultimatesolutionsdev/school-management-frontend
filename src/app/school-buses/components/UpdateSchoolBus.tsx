"use client";
import { ErrorMessage, FormAutocomplete, FormDialog, FormTextInput } from "@/components";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import * as yup from "yup";
import { GetSchoolBusDetailRes, SchoolBusesAPI, UpdateSchoolBusReq } from "@/services";
import { Driver, ErrorMessageType } from "@/types";
import { SnackbarDataType } from "@/types";

const schema = yup.object({
    carNo: yup.string().required("Car No is required"),
    carType: yup.string().required("Car Type is required"),
    driver: yup.object({
        value: yup.number().required(),
        label: yup.string().required(),
    }).default(null).required("Driver is required"),
});

type IFormInput = yup.InferType<typeof schema>;

type UpdateSchoolBusesProps = {
    open?: boolean;
    onClose?: () => void;
    schoolBusId?: number | null;
    onUpdateSuccess?: () => void;
};
export default function UpdateSchoolBus({
    open = false,
    onClose,
    schoolBusId,
    onUpdateSuccess,
}: UpdateSchoolBusesProps) {
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const {
        reset,
        control,
        handleSubmit,
    } = useForm<IFormInput>({
        resolver: yupResolver(schema),
        defaultValues: {
            carNo: "",
            carType: "",
            driver: undefined,
        },
    });

    const { data: driverList, isLoading: isDriverListLoading } = useSWR("/api/drivers", () => SchoolBusesAPI.getDriverList());

    const driversOptions = useMemo(() => {
        const drivers = driverList || [];
        return drivers.map((driver: Driver) => ({
            value: driver.id,
            label: driver.name,
        }));
    }, [driverList]);

    const { data: schoolBus, isLoading, mutate } = useSWR<GetSchoolBusDetailRes>(
        `/api/school-buses/${schoolBusId}`,
        schoolBusId ? () => SchoolBusesAPI.getById(schoolBusId) : null,
    );

    useEffect(() => {
        if (open && schoolBus) {
            const driverOptions = driversOptions.find(
                (driver) => driver.value === schoolBus.driverId,
            )
            reset({
                carNo: schoolBus?.carNo || "",
                carType: schoolBus?.carType || "",
                driver: driverOptions || undefined,
            })
        }
    }, [schoolBus, reset, open, driversOptions]);

    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        if (!schoolBusId) return;
        try {
            setOpenOverlayLoading(true);
            const reqData: UpdateSchoolBusReq = {
                carNo: formData.carNo,
                carType: formData.carType,
                driverId: formData.driver.value,
            };
            const res = await SchoolBusesAPI.update(schoolBusId, reqData);
            setSnackbar({
                open: true,
                text: res.message || "School bus is successfully updated.",
                type: "success",
            });
            mutate();
            onUpdateSuccess?.();
            onClose?.();

        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to update Ferry.",
                error
            })
        } finally {
            setOpenOverlayLoading(false);
        }
    };

    return (
        <FormDialog
            formType="update"
            open={open}
            title="Ferry"
            subTitle="Update ferry information"
            onSubmit={handleSubmit(onSubmit)}
            onClose={onClose}
            openOverlayLoading={openOverlayLoading}
            snackbar={snackbar}
            onCloseSnackbar={() => setSnackbar({ open: false })}
            openLoading={isLoading || isDriverListLoading}
        >
            <FormTextInput name="carNo" control={control} label="Car No." />
            <FormTextInput name="carType" control={control} label="Car Type" />
            <FormAutocomplete
                name="driver"
                control={control}
                label="Driver"
                placeholder="please choose driver"
                options={driversOptions}
                getOptionLabel={(option) => option.label}
                isOptionEqualToValue={(option, value) => option.value == value?.value}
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