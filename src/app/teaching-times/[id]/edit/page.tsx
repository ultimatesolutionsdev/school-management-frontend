"use client";

import { AddButton, CancelButton, ErrorMessage, FormAutocomplete, FormCheckbox, FormFieldContainer, FormRow, FormSelector, FormTextInput, FormTimePicker, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType, UpdateButton } from "@/components";
import { useHeader } from "@/contexts";
import { AcademicYearAPI, GradeAPI } from "@/services";
import { TeachingTimeAPI, UpdateTeachingTimeRequest } from "@/services/teaching-time";
import { AcademicYear, ErrorMessageType, Grade, SnackbarDataType } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { Box, Stack, TableCell, TableRow, Typography } from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import useSWR, { mutate } from "swr";
import * as yup from "yup";

const schema = yup.object({
    academicYearId: yup.number().required("Academic Year is required"),
    teachingTimeGrades: yup.array().of(
        yup.object({
            value: yup.number().required(),
            label: yup.string().required(),
        }),
    ).min(1, "At least one grade must be selected").required("Grades are required"),
    teachingTimePeriods: yup.array().of(
        yup.object({
            id: yup.number().optional(),
            name: yup.string().required("Period name is required"),
            startTime: yup.mixed().required("Start time is required"),
            endTime: yup.mixed().required("End time is required"),
            isBreak: yup.boolean().default(false),
        })
    ).min(1, "At least one period is required").required("Teaching periods are required"),
})

type IFormInput = yup.InferType<typeof schema>;

export default function EditTeachingTimePage() {
    const router = useRouter();
    const { id } = useParams();
    const templateId = Number(id);
    const { setTitle } = useHeader();
    const {
        reset,
        control,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm<IFormInput>({
        resolver: yupResolver(schema),
        defaultValues: {
            academicYearId: undefined,
            teachingTimeGrades: [],
            teachingTimePeriods: [
                {
                    name: undefined,
                    startTime: undefined,
                    endTime: undefined,
                    isBreak: false,
                }
            ],
        }
    });

    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

    const { data: teachingtime } = useSWR(
        templateId ? `/api/teaching-times/${templateId}` : null,
        () => TeachingTimeAPI.getById(templateId),
    );
    const { data: academicYearList } = useSWR(
        "/api/academic-years",
        () => AcademicYearAPI.getList(),
    );
    const { data: gradeList } = useSWR(
        "/api/grades",
        () => GradeAPI.getList(),
    );

    const academicYearOptions = useMemo(() => {
        const academicYears = academicYearList || [];
        return academicYears.map((academicYear: AcademicYear) => ({
            value: academicYear.id,
            label: academicYear.name,
        }));
    }, [academicYearList]);

    const gradeOptions = useMemo(() => {
        const grades = gradeList || [];
        return grades.map((grade: Grade) => ({
            value: grade.id,
            label: grade.name,
        }));
    }, [gradeList]);

    // Table header for period input rows
    const TableHeaderData: TableHeaderDataType[] = [
        { text: "Name" },
        { text: "From Time" },
        { text: "To Time" },
        { text: "Duration", style: { textAlign: "center" } },
        { text: "Break", style: { textAlign: "center" } },
        { text: "Action", style: { textAlign: "center" } }
    ];

    const { fields, append, remove } = useFieldArray({
        control,
        name: "teachingTimePeriods"
    });

    const calculateDuration = (startTime: any, endTime: any): string => {
        if (!startTime || !endTime) return "0 min";

        // normalize Dayjs or string to HH:mm
        const fmt = (t: any) => {
            if (t && typeof t === "object" && typeof t.format === "function") {
                return t.format("HH:mm");
            }
            if (typeof t === "string") return t;
            return "";
        };

        const s = fmt(startTime);
        const e = fmt(endTime);
        if (!s || !e) return "0 min";

        const [startHour, startMin] = s.split(":").map(Number);
        const [endHour, endMin] = e.split(":").map(Number);

        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;

        let duration = endMinutes - startMinutes;

        if (duration < 0) {
            duration = (24 * 60) + duration;
        }

        return duration > 0 ? `${duration} min` : "0 min";
    };

    useEffect(() => {
        if (teachingtime) {
            reset({
                academicYearId: teachingtime.academicYearId,
                teachingTimeGrades: (teachingtime.teachingTimeGrades || []).map(gt => ({
                    value: gt.gradeId,
                    label: gt.grade?.name || `Grade ${gt.gradeId}`,
                })),
                teachingTimePeriods: teachingtime.teachingTimePeriods,
            });
        }
    }, [teachingtime, reset]);


    useEffect(() => {
        setTitle("Teaching Time");
    }, []);

    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            const reqData: UpdateTeachingTimeRequest = {
                academicYearId: formData.academicYearId,
                teachingTimeGrades: formData.teachingTimeGrades.map(g => ({ gradeId: g.value })),
                teachingTimePeriods: formData.teachingTimePeriods.map((p, index) => {
                    // convert Dayjs or object to string
                    const toStr = (t: any) =>
                        t && typeof t === "object" && typeof t.format === "function"
                            ? t.format("HH:mm")
                            : t;

                    const start = toStr(p.startTime);
                    const end = toStr(p.endTime);

                    const periodData: any = {
                        name: p.name,
                        startTime: start,
                        endTime: end,
                        isBreak: p.isBreak,
                        duration: parseInt(calculateDuration(start, end).replace(' min', '')),
                    };

                    // Only include ID if it exists (for existing periods)
                    if (p.id) {
                        periodData.id = p.id;
                    }

                    return periodData;
                }),
            };
            const res = await TeachingTimeAPI.update(templateId, reqData);
            await mutate("/api/teaching-times");
            setSnackbar({
                open: true,
                text: res.message || "Teaching Time updated successfully.",
                type: "success",
            });
            // Add delay to allow user to see success message
            setTimeout(() => {
                router.push("/teaching-times");
            }, 1000);
        } catch (error: any) {
            // Handle 409 Conflict error specifically
            if (error?.response?.status === 409) {
                const errorMessage = error.response.data?.message || 'Cannot modify teaching time because it is being used by existing timetables.';
                setErrMsg({ 
                    open: true, 
                    title: "Cannot Update Teaching Time",
                    error: errorMessage 
                });
            } else {
                setErrMsg({ 
                    open: true, 
                    title: "Failed to update Teaching Time.",
                    error: error?.message || "An unexpected error occurred."
                });
            }
        } finally {
            setOpenOverlayLoading(false);
        }
    };
    const handleAddPeriod = () => {
        append({
            name: "",
            startTime: "",
            endTime: "",
            isBreak: false,
        });
    };
    const handleRemovePeriod = (index: number) => {
        remove(index);
    };
    return (
        <Box sx={{ height: "100%", overflowY: "auto" }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={1.5}>
                    <Box>
                        <Typography variant="h4"
                            component="h1"
                            gutterBottom
                            sx={{ fontSize: 16, fontWeight: 500 }}>
                            Update teaching time information
                        </Typography>
                    </Box>
                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormSelector
                                    name="academicYearId"
                                    control={control}
                                    label="Academic Year"
                                    options={[
                                        { label: "please choose academic year", value: undefined },
                                        ...academicYearOptions,
                                    ]}
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: { xs: 300, md: 730 } }}>
                                <FormAutocomplete
                                    name="teachingTimeGrades"
                                    control={control}
                                    label="Grades"
                                    options={gradeOptions}
                                    getOptionLabel={(option) => option.label}
                                    isOptionEqualToValue={(option, value) => option.value === value?.value}
                                    multiple={true}
                                    placeholder="please choose grade"
                                />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>
                    <Box>
                        <Box sx={{ display: "flex", gap: 2, mb: 2 }} justifyContent={"flex-end"}>
                            <AddButton onClick={handleAddPeriod} />
                        </Box>
                        <Table headerData={TableHeaderData} totalLength={fields.length} visiblePagination={false}>
                            {fields.map((field, index) => {
                                const periods = watch("teachingTimePeriods") || [];
                                const duration = calculateDuration(
                                    periods[index]?.startTime,
                                    periods[index]?.endTime
                                );

                                return (
                                    <TableRow key={field.id}>
                                        <TableCell sx={{ width: 200 }}>
                                            <FormTextInput
                                                name={`teachingTimePeriods.${index}.name`}
                                                control={control}
                                                label=""
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <FormTimePicker
                                                name={`teachingTimePeriods.${index}.startTime`}
                                                control={control}
                                                label=""
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <FormTimePicker
                                                name={`teachingTimePeriods.${index}.endTime`}
                                                control={control}
                                                label=""
                                            />
                                        </TableCell>
                                        <TableCell align="center">{duration}</TableCell>
                                        <TableCell align="center">
                                            <Box
                                                sx={{
                                                    display: "inline-flex",
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                    width: "100%",

                                                    "& .MuiFormControlLabel-root": {
                                                        margin: 0,
                                                    },
                                                    "& .MuiTypography-root": {
                                                        display: "none",
                                                    },
                                                }}
                                            >
                                                <FormCheckbox
                                                    name={`teachingTimePeriods.${index}.isBreak`}
                                                    control={control}
                                                    label=""
                                                />
                                            </Box>
                                        </TableCell>
                                        <TableCell align="center">
                                            <RemoveButton onClick={() => handleRemovePeriod(index)} />
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </Table>
                    </Box>
                    <FormRow>
                        <FormFieldContainer>
                            <UpdateButton type="submit" />
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <CancelButton onClick={() => router.back()} />
                        </FormFieldContainer>
                    </FormRow>
                </Stack>
            </Box>
            {openOverlayLoading && <OverlayLoading />}
            <SnackbarMessage
                snackbar={snackbar}
                handleOnClose={() => setSnackbar({ open: false })}
            />
            <ErrorMessage
                open={errMsg.open}
                error={errMsg.error}
                title={errMsg.title}
                onClose={() => setErrMsg({ open: false })}
            />
        </Box>
    )
}
