"use client";
import { ErrorMessage, FormAutocomplete, FormDialog, FormTextInput } from "@/components";
import { apiClient } from "@/services/api-client";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import useSWR from "swr";
import * as yup from "yup";
import { SchoolBusesAPI, CreateSchoolBusReq } from "@/services";
import { Driver, ErrorMessageType } from "@/types";
import { SnackbarDataType } from "@/types";
import { useMemo, useState } from "react";

type IFormInput = yup.InferType<typeof schema>;

type AddSchoolBusesProps = {
    open?: boolean;
    onClose?: () => void;
    onCreateSuccess?: () => void;
};

const schema = yup.object({
    carNo: yup.string().required("Car No is required"),
    carType: yup.string().required("Car Type is required"),
    driver: yup.object({
        value: yup.number().required(),
        label: yup.string().required(),
    }).default(null).required("Driver is required"),
});

// const fetchDrivers = () => apiClient.get<Driver[]>("/drivers").then((r) => r.data);

export default function AddSchoolBus({
    open = false,
    onClose,
    onCreateSuccess,
}: AddSchoolBusesProps) {
    const {
        reset,
        control,
        handleSubmit,
        formState: { errors }
    } = useForm<IFormInput>({
        resolver: yupResolver(schema),
        defaultValues: {
            carNo: "",
            carType: "",
            driver: undefined,
        },
    });
    // const { data: drivers } = useSWR<Driver[]>(open ? "/api/drivers" : null, fetchDrivers);
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });

    const { data: driverList, isLoading: isLoadingDriverList } = useSWR(
        "/api/drivers",
        () => SchoolBusesAPI.getDriverList(),
    )

    const driverOptions = useMemo(() => {
        const drivers = driverList || [];
        return drivers.map((driver: Driver) => ({
            value: driver.id,
            label: driver.name,
        }));
    }, [driverList]);

    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            const reqData: CreateSchoolBusReq = {
                carNo: formData.carNo,
                carType: formData.carType,
                driverId: formData.driver.value
            };
            const res = await SchoolBusesAPI.create(reqData);
            setSnackbar({
                open: true,
                text: res.message || "Ferry is successfully created.",
                type: "success",
            });
            reset();
            onCreateSuccess?.();
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to create Ferry.",
                error
            })
        } finally {
            setOpenOverlayLoading(false);
        }
    };

    return (
        <FormDialog
            open={open}
            title="Ferry"
            subTitle="Fill new ferry information"
            onSubmit={handleSubmit(onSubmit)}
            onClose={onClose}
            openOverlayLoading={openOverlayLoading}
            openLoading={isLoadingDriverList}
            snackbar={snackbar}
            onCloseSnackbar={() => setSnackbar({ open: false })}
        >
            <FormTextInput name="carNo" control={control} label="Car No." />
            <FormTextInput name="carType" control={control} label="Car Type" />
            <FormAutocomplete
                name="driver"
                control={control}
                label="Driver"
                placeholder="please choose driver"
                options={driverOptions}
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
