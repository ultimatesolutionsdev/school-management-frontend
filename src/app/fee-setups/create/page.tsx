"use client";
import {
    AddButton,
    CancelButton,
    EditButton,
    ErrorMessage,
    FormFieldContainer,
    FormRow,
    FormSelector,
    FormTextInput,
    OverlayLoading,
    RemoveButton,
    SaveButton,
    SnackbarMessage,
    Table,
    TableHeaderDataType,
} from "@/components";
import { useHeader } from "@/contexts";
import { AcademicYearAPI, FeeTypesAPI, GradeAPI } from "@/services";
import { FeeSetupAPI } from "@/services/fee-setup/fee-setup.api";
import { CreateFeeSetupRequest } from "@/services/fee-setup/fee-setup.type";
import {
    AcademicYear,
    ErrorMessageType,
    FeeSetupItems,
    FeeType,
    Grade,
    SnackbarDataType,
} from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { Box, Stack, TableCell, TableRow, Typography } from "@mui/material";
import Image from "next/image";
import crossIcon from "../img/close.png";
import checkIcon from "../img/tick.png";
import { useEffect, useMemo, useState } from "react";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import useSWR, { mutate } from "swr";
import { useRouter } from "next/navigation";
import { schema } from "../utils/FeeSetUpSchema";
import * as yup from "yup";
import AddFeeSetUp from "../components/AddFeeSetUp";
import UpdateFeeSetUp from "../components/UpdateFeeSetUp";

type IFormInput = yup.InferType<typeof schema>;

export default function CreateFeeSetUpPage() {
    const router = useRouter();
    const { setTitle } = useHeader();
    const {
        reset,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<IFormInput>({
        resolver: yupResolver(schema),
        defaultValues: {
            name: "",
            academicYearId: undefined,
            gradeId: undefined,
            studentTypeId: undefined,
            feeSetupItems: [],
        },
    });

    const [errorMsg, setErrorMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [openAddForm, setOpenAddForm] = useState(false);
    const [openUpdateForm, setOpenUpdateForm] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<any>(null);

    const { data: academicYearIdList } = useSWR("/api/academic-years", () =>
        AcademicYearAPI.getList(),
    );

    const { data: gradeIdList } = useSWR("/api/grades", () => GradeAPI.getList());

    const academicYearOptions = useMemo(() => {
        const academicYears = academicYearIdList || [];
        return academicYears.map((academicYear: AcademicYear) => ({
            value: academicYear.id,
            label: academicYear.name,
        }));
    }, [academicYearIdList]);

    const gradeOptions = useMemo(() => {
        const grades = gradeIdList || [];
        return grades.map((grade: Grade) => ({
            value: grade.id,
            label: grade.name,
        }));
    }, [gradeIdList]);

    const { data: feeTypeIdList } = useSWR("/api/fee-types", () =>
        FeeTypesAPI.getList(),
    );

    const feeTypeOptions = useMemo(() => {
        const feeTypes = feeTypeIdList || [];
        return feeTypes.map((feeType: FeeType) => ({
            value: feeType.id,
            label: feeType.name,
        }));
    }, [feeTypeIdList]);

    const TableHeaderData: TableHeaderDataType[] = [
        { text: "No", style: { textAlign: "right" }, width: 50 },
        { text: "Fee Type" },
        { text: "First Payment Required", style: { textAlign: "center" } },
        { text: "Total Amount" },
        { text: "Installment Allowed", style: { textAlign: "center" } },
        { text: "Installment Count", style: { textAlign: "center" } },
        { text: "Action", style: { textAlign: "center" } },
    ];

    const handleAddItem = (item: any) => {
        // Format the data to match the main schema requirements
        const formattedItem = {
            feeTypeId: item.feeTypeId,
            totalAmount: item.totalAmount,
            firstPaymentRequired: item.firstPaymentRequired,
            installmentAllowed: item.installmentAllowed,
            installmentCount: item.installmentAllowed
                ? item.feeSetupItemInstallments?.length || 1
                : (item.totalAmount ? 1 : 0), // 1 for total amount when installments not allowed
            feeSetupItemInstallments: item.feeSetupItemInstallments || [
                {
                    installmentNo: item.installmentNo,
                    amount: item.amount,
                    firstPaymentRequired: item.firstPaymentRequired,
                    dueDate: item.dueDate,
                },
            ],
        };

        append(formattedItem);
    };

    const handleEditItem = (index: number) => {
        const itemToEdit = fields[index];
        setItemToEdit(itemToEdit);
        setOpenUpdateForm(true);
    };

    const handleUpdateItem = (updatedItem: FeeSetupItems) => {
        if (itemToEdit !== null) {
            const index = fields.findIndex((field) => field.id === itemToEdit.id);
            if (index !== -1) {
                update(index, updatedItem);
            }
        }
        setOpenUpdateForm(false);
        setItemToEdit(null);
    };

    const { fields, append, remove, update } = useFieldArray({
        control,
        name: "feeSetupItems",
    });
    const handleRemoveSetup = (index: number) => {
        remove(index);
    };

    useEffect(() => {
        setTitle("Fee Setup");
    }, []);

    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            const reqData: CreateFeeSetupRequest = {
                name: formData.name,
                academicYearId: formData.academicYearId,
                gradeId: formData.gradeId,
                studentType: formData.studentTypeId as "old" | "new",
                feeSetupItems: formData.feeSetupItems.map((item, index) => ({
                    id: index, // Use index as id
                    feeTypeId: item.feeTypeId,
                    firstPaymentRequired: item.firstPaymentRequired,
                    totalAmount: item.totalAmount,
                    installmentAllowed: item.installmentAllowed,
                    installmentCount: item.installmentCount,
                    feeSetupItemInstallments: item.feeSetupItemInstallments?.map(
                        (installment, installmentIndex) => ({
                            id: installmentIndex, // Use installmentIndex as id
                            installmentNo: installment.installmentNo,
                            amount: installment.amount,
                            firstPaymentRequired: installment.firstPaymentRequired,
                            dueDate: installment.dueDate,
                        }),
                    ),
                })),
            };

            const res = await FeeSetupAPI.create(reqData);
            await mutate("/api/fee-setups");
            setSnackbar({
                open: true,
                text: res.message || "Fee setup created successfully",
                type: "success",
            });
            setTimeout(() => {
                router.push("/fee-setups");
            }, 1000);
        } catch (error) {
            setErrorMsg({
                open: true,
                title: "Fail to create Fee Setup.",
                error,
            });
            setSnackbar({
                open: true,
                text: "Failed to create fee setup",
                type: "error",
            });
        } finally {
            setOpenOverlayLoading(false);
        }
    };

    return (
        <Box sx={{ height: "100%", overflowY: "auto" }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={1.5}>
                    <Box>
                        <Typography
                            variant="h4"
                            component="h1"
                            gutterBottom
                            sx={{ fontSize: 16, fontWeight: 500 }}
                        >
                            Add a Fee Set Up
                        </Typography>
                    </Box>
                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormTextInput name="name" control={control} label="Name" />
                            </Box>
                        </FormFieldContainer>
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
                            <Box sx={{ width: 300 }}>
                                <FormSelector
                                    name="gradeId"
                                    control={control}
                                    label="Grade"
                                    options={[
                                        { label: "please choose grade", value: undefined },
                                        ...gradeOptions,
                                    ]}
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormFieldContainer>
                                    <Box sx={{ width: 300 }}>
                                        <FormSelector
                                            name="studentTypeId"
                                            control={control}
                                            label="Student Type"
                                            options={[
                                                {
                                                    label: "please choose student type",
                                                    value: undefined,
                                                },
                                                { label: "Old", value: "old" },
                                                { label: "New", value: "new" },
                                            ]}
                                        />
                                    </Box>
                                </FormFieldContainer>
                            </Box>
                        </FormFieldContainer>
                    </FormRow>
                    <Box sx={{ maxWidth: "100%" }}>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                mb: 2,
                            }}
                        >
                            <Typography
                                variant="h4"
                                component="h1"
                                gutterBottom
                                sx={{ fontSize: 16, fontWeight: 500, mb: 0 }}
                            >
                                Fee Set Up Items
                            </Typography>
                            <AddButton onClick={() => setOpenAddForm(true)} />
                        </Box>
                        <Table
                            headerData={TableHeaderData}
                            totalLength={fields.length}
                            visiblePagination={false}
                        >
                            {fields.map((field, index) => {
                                const feeType = feeTypeOptions.find(
                                    (option) => option.value === field.feeTypeId,
                                );
                                return (
                                    <TableRow key={field.id}>
                                        <TableCell sx={{ width: 60, textAlign: "right" }}>
                                            {index + 1}
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">{feeType?.label}</Typography>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            {!field.firstPaymentRequired ? (
                                                <Image
                                                    src={crossIcon}
                                                    alt="Cross"
                                                    width={20}
                                                    height={20}
                                                />
                                            ) : (
                                                <Image
                                                    src={checkIcon}
                                                    alt="Check"
                                                    width={20}
                                                    height={20}
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {field.totalAmount}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            {field.installmentAllowed ? (
                                                <Image
                                                    src={checkIcon}
                                                    alt="Check"
                                                    width={20}
                                                    height={20}
                                                />
                                            ) : (
                                                <Image
                                                    src={crossIcon}
                                                    alt="Cross"
                                                    width={20}
                                                    height={20}
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            <Typography variant="body2">
                                                {field.installmentCount}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: "center" }}>
                                            <EditButton onClick={() => handleEditItem(index)} />
                                            <RemoveButton onClick={() => handleRemoveSetup(index)} />
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </Table>
                    </Box>
                    <FormRow>
                        <FormFieldContainer>
                            <SaveButton type="submit" disabled={fields.length === 0} />
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <CancelButton onClick={() => router.back()} />
                        </FormFieldContainer>
                    </FormRow>
                </Stack>
            </Box>
            <AddFeeSetUp
                open={openAddForm}
                onClose={() => setOpenAddForm(false)}
                onAddItem={handleAddItem}
            />
            <UpdateFeeSetUp
                open={openUpdateForm}
                onClose={() => setOpenUpdateForm(false)}
                onAddItem={handleUpdateItem}
                existingData={itemToEdit}
            />
            {openOverlayLoading && <OverlayLoading />}
            <SnackbarMessage
                snackbar={snackbar}
                handleOnClose={() => setSnackbar({ open: false })}
            />
            <ErrorMessage
                open={errorMsg.open}
                error={errorMsg.error}
                title={errorMsg.title}
                onClose={() => setErrorMsg({ open: false })}
            />
        </Box>
    );
}
