"use client";
import {
    CancelButton,
    ErrorMessage,
    FormAutocomplete,
    FormDatePicker,
    FormFieldContainer,
    FormReadOnlyInput,
    FormRow,
    FormSelector,
    FormTextInput,
    OverlayLoading,
    SnackbarMessage,
    UpdateButton,
} from "@/components";
import { useHeader } from "@/contexts";
import { EMPLOYEE_TYPES } from "@/data";
import { CityAPI, DepartmentAPI, TownshipAPI } from "@/services";
import { EmployeeAPI, UpdateEmployeeReq } from "@/services/employee";
import { PositionAPI } from "@/services/position";
import {
    City,
    Department,
    ErrorMessageType,
    Position,
    SnackbarDataType,
    Subject,
} from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import {
    Box,
    Stack,
    Typography,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    FormHelperText,
} from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SubmitHandler, useForm, Controller } from "react-hook-form";
import useSWR, { mutate } from "swr";
import * as yup from "yup";

const schema = yup.object({
    employeeCode: yup.string().required("Employee Code is required"),
    name: yup.string().required("Name is required"),
    joinDate: yup.string().required("Joined Date is required"),
    nrc: yup.string().required("NRC No. is required"),
    phone: yup.string().required("Phone No. is required"),
    status: yup.string().optional(),
    gender: yup.string().oneOf(["Male", "Female"]).required("Gender is required"),
    dob: yup.string().required("Date Of Birth is required"),
    city: yup
        .object({
            value: yup.number().required(),
            label: yup.string().required(),
        })
        .default(undefined)
        .required("City is required"),
    township: yup
        .object({
            value: yup.number().required(),
            label: yup.string().required(),
        })
        .default(undefined)
        .required("Township is required"),
    address: yup.string().required("Address is required"),
    department: yup
        .object({
            value: yup.number().required(),
            label: yup.string().required(),
        })
        .default(undefined)
        .required("Department is required"),
    position: yup
        .object({
            value: yup.number().required(),
            label: yup.string().required(),
        })
        .default(undefined)
        .required("Position is required"),
    subject: yup
        .object({
            value: yup.number().required(),
            label: yup.string().required(),
        })
        .default(undefined)
        .nullable()
        .when("employeeType", {
            is: (val: string) => val === "teacher",
            then: (schema) => schema.required("Subject is required"),
            otherwise: (schema) => schema.optional().nullable(),
        }),
    employeeType: yup.string().required("Employee Type is required"),
    qualification: yup
        .string()
        .default(undefined)
        .nullable()
        .when("employeeType", {
            is: (val: string) => val === "teacher",
            then: (schema) => schema.required("Qualification is required"),
            otherwise: (schema) => schema.optional().nullable(),
        }),
    driverLicenseNo: yup
        .string()
        .default(undefined)
        .nullable()
        .when("employeeType", {
            is: (val: string) => val === "driver",
            then: (schema) => schema.required("Driver License No. is required"),
            otherwise: (schema) => schema.optional().nullable(),
        }),
    driverLicenseExpireDate: yup
        .string()
        .default(undefined)
        .nullable()
        .when("employeeType", {
            is: (val: string) => val === "driver",
            then: (schema) =>
                schema.required("Driver License Expire Date is required"),
            otherwise: (schema) => schema.optional().nullable(),
        }),
});

type IFormInput = yup.InferType<typeof schema>;

export default function UpdateEmployeePage() {
    const router = useRouter();
    const params = useParams();
    const { setTitle } = useHeader();
    const [employeeId, setEmployeeId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    const {
        reset,
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
    } = useForm<IFormInput>({
        resolver: yupResolver(schema),
    });

    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const employeeType = watch("employeeType");

    const { data: cityList } = useSWR("/api/cities", () => CityAPI.getList());
    const { data: townshipList } = useSWR("/api/townships", () =>
        TownshipAPI.getList(),
    );
    const { data: departmentList } = useSWR("/api/departments", () =>
        DepartmentAPI.getList(),
    );
    const { data: positionList } = useSWR("/api/positions", () =>
        PositionAPI.getList(),
    );
    const { data: subjectList } = useSWR("/api/subjects", () =>
        EmployeeAPI.getSubjects(),
    );

    useEffect(() => {
        setTitle("Employee");
        const fetchEmployee = async () => {
            if (!params?.id) return;
            setLoading(true);
            try {
                const data = await EmployeeAPI.getById(Number(params.id));
                setEmployeeId(data.id);
                reset({
                    employeeCode: data.employeeCode,
                    name: data.name,
                    nrc: data.nrc,
                    phone: data.phone,
                    joinDate: data.joinDate,
                    status: data.status || "Active",
                    gender: data.gender?.toLowerCase() === "male" ? "Male" : "Female",
                    dob: data.dob,
                    city: data.city
                        ? { value: data.city.id, label: data.city.name }
                        : undefined,
                    township: data.township
                        ? { value: data.township.id, label: data.township.name }
                        : undefined,
                    address: data.address,
                    department: data.department
                        ? { value: data.department.id, label: data.department.name }
                        : undefined,
                    position: data.position
                        ? { value: data.position.id, label: data.position.name }
                        : undefined,
                    employeeType: data.employeeType,
                    qualification:
                        data.employeeType === "teacher" ? data.qualification : "",
                    subject:
                        subjectList && data.employeeType === "teacher" && data.subjectId
                            ? {
                                value: data.subjectId,
                                label:
                                    subjectList.find((s) => s.id === data.subjectId)
                                        ?.subjectName || "",
                            }
                            : null,
                    driverLicenseNo:
                        data.employeeType === "driver" ? data.driverLicenseNo : "",
                    driverLicenseExpireDate:
                        data.employeeType === "driver"
                            ? data.driverLicenseExpireDate
                            : null,
                });
            } catch (e) {
                setErrMsg({
                    open: true,
                    title: "Failed to fetch employee data.",
                    error: e,
                });
            } finally {
                setLoading(false);
            }
        };
        fetchEmployee();
    }, [params.id, setTitle, reset, subjectList]);

    const cityOptions = useMemo(
        () =>
            (cityList || []).map((city: City) => ({
                value: city.id,
                label: city.name,
            })),
        [cityList],
    );
    const townshipOptions = useMemo(
        () =>
            (townshipList || []).map((township) => ({
                value: township.id,
                label: township.name,
            })),
        [townshipList],
    );
    const departmentOptions = useMemo(
        () =>
            (departmentList || []).map((department: Department) => ({
                value: department.id,
                label: department.name,
            })),
        [departmentList],
    );
    const positionOptions = useMemo(
        () =>
            (positionList || []).map((position: Position) => ({
                value: position.id,
                label: position.name,
            })),
        [positionList],
    );
    const subjectOptions = useMemo(
        () =>
            (subjectList || []).map((subject: Subject) => ({
                value: subject.id,
                label: subject.subjectName,
            })),
        [subjectList],
    );

    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            if (employeeId == null) throw new Error("Employee ID is missing");

            const reqData: UpdateEmployeeReq = {
                employeeCode: formData.employeeCode,
                name: formData.name,
                nrc: formData.nrc,
                phone: formData.phone,
                joinDate: formData.joinDate,
                status: (formData.status as "Active" | "Inactive") || "Active",
                gender: formData.gender.toLowerCase() as "male" | "female",
                dob: formData.dob,
                cityId: formData.city.value,
                townshipId: formData.township.value,
                address: formData.address,
                departmentId: formData.department.value,
                positionId: formData.position.value,
                employeeType: formData.employeeType as
                    | "teacher"
                    | "employee"
                    | "driver",

                // teacher-only fields
                qualification:
                    formData.employeeType === "teacher"
                        ? formData.qualification || null
                        : null,
                subjectId:
                    formData.employeeType === "teacher"
                        ? (formData.subject?.value ?? null)
                        : null,

                // driver-only fields
                driverLicenseNo:
                    formData.employeeType === "driver"
                        ? formData.driverLicenseNo || null
                        : null,
                driverLicenseExpireDate:
                    formData.employeeType === "driver"
                        ? formData.driverLicenseExpireDate || null
                        : null,
            };

            const res = await EmployeeAPI.update(employeeId, reqData);
            await mutate("/api/employees");
            setSnackbar({
                open: true,
                text: res.message || "Employee updated successfully.",
                type: "success",
            });
            // Add delay to allow user to see success message
            setTimeout(() => {
                router.push("/employees");
            }, 1000);
        } catch (error) {
            setErrMsg({ open: true, title: "Failed to update Employee." });
        } finally {
            setOpenOverlayLoading(false);
        }
    };

    if (loading) return <OverlayLoading />;

    return (
        <Box sx={{ height: "100%", overflowY: "auto" }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={1.5} sx={{ p: 1 }}>
                    <Typography variant="h4" sx={{ fontSize: 16, fontWeight: 500 }}>
                        Update employee information
                    </Typography>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormTextInput
                                    name="employeeCode"
                                    control={control}
                                    label="Employee Code"
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormTextInput name="name" control={control} label="Name" />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormTextInput name="nrc" control={control} label="NRC No." />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormTextInput
                                    name="phone"
                                    control={control}
                                    label="Contact Phone No."
                                />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormDatePicker
                                    name="joinDate"
                                    control={control}
                                    label="Joined Date"
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormReadOnlyInput label="Status" value="Active" />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <Controller
                                    name="gender"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <FormControl
                                            component="fieldset"
                                            error={!!fieldState.error}
                                        >
                                            <FormLabel component="legend">Gender</FormLabel>
                                            <RadioGroup row {...field}>
                                                <FormControlLabel
                                                    value="Male"
                                                    control={<Radio />}
                                                    label="Male"
                                                />
                                                <FormControlLabel
                                                    value="Female"
                                                    control={<Radio />}
                                                    label="Female"
                                                />
                                            </RadioGroup>
                                            {fieldState.error && (
                                                <FormHelperText>
                                                    {fieldState.error.message}
                                                </FormHelperText>
                                            )}
                                        </FormControl>
                                    )}
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormDatePicker
                                    name="dob"
                                    control={control}
                                    label="Date Of Birth"
                                />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormAutocomplete
                                    name="city"
                                    control={control}
                                    label="City"
                                    options={cityOptions}
                                    getOptionLabel={(o) => o?.label || ""}
                                    isOptionEqualToValue={(o, v) => o.value === v?.value}
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormAutocomplete
                                    name="township"
                                    control={control}
                                    label="Township"
                                    options={townshipOptions}
                                    getOptionLabel={(o) => o?.label || ""}
                                    isOptionEqualToValue={(o, v) => o.value === v?.value}
                                />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>

                    <FormFieldContainer>
                        <Box sx={{ width: "calc(300px * 2 + 12px)" }}>
                            <FormTextInput
                                name="address"
                                control={control}
                                label="Address"
                                multiline
                            />
                        </Box>
                    </FormFieldContainer>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormAutocomplete
                                    name="department"
                                    control={control}
                                    label="Department"
                                    options={departmentOptions}
                                    getOptionLabel={(o) => o?.label || ""}
                                    isOptionEqualToValue={(o, v) => o.value === v?.value}
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormAutocomplete
                                    name="position"
                                    control={control}
                                    label="Position"
                                    options={positionOptions}
                                    getOptionLabel={(o) => o?.label || ""}
                                    isOptionEqualToValue={(o, v) => o.value === v?.value}
                                />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormSelector
                                    name="employeeType"
                                    control={control}
                                    label="Employee Type"
                                    options={EMPLOYEE_TYPES}
                                />
                            </Box>
                        </FormFieldContainer>
                        {employeeType === "teacher" && (
                            <FormFieldContainer>
                                <Box sx={{ width: 300 }}>
                                    <FormTextInput
                                        name="qualification"
                                        control={control}
                                        label="Qualification"
                                    />
                                </Box>
                            </FormFieldContainer>
                        )}
                    </FormRow>

                    {employeeType === "teacher" && (
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormAutocomplete
                                    name="subject"
                                    control={control}
                                    label="Subjects"
                                    options={subjectOptions}
                                    getOptionLabel={(o) => o?.label || ""}
                                    isOptionEqualToValue={(o, v) => o.value === v?.value}
                                />
                            </Box>
                        </FormFieldContainer>
                    )}

                    {employeeType === "driver" && (
                        <FormRow>
                            <FormFieldContainer>
                                <Box sx={{ width: 300 }}>
                                    <FormTextInput
                                        name="driverLicenseNo"
                                        control={control}
                                        label="License No."
                                    />
                                </Box>
                            </FormFieldContainer>
                            <FormFieldContainer>
                                <Box sx={{ width: 300 }}>
                                    <FormDatePicker
                                        name="driverLicenseExpireDate"
                                        control={control}
                                        label="License Expiry"
                                    />
                                </Box>
                            </FormFieldContainer>
                        </FormRow>
                    )}

                    <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                        <UpdateButton type="submit" />
                        <CancelButton onClick={() => router.back()} />
                    </Stack>
                </Stack>
            </Box>
            {openOverlayLoading && <OverlayLoading />}
            <ErrorMessage
                open={errMsg.open}
                error={errMsg.error}
                title={errMsg.title}
                onClose={() => setErrMsg({ open: false })}
            />
            <SnackbarMessage
                snackbar={snackbar}
                handleOnClose={() => setSnackbar({ open: false })}
            />
        </Box>
    );
}
