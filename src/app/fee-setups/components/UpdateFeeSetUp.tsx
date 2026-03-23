"use client";

import {
    AddButton,
    ErrorMessage,
    FormCheckbox,
    FormDatePicker,
    FormDialog,
    FormFieldContainer,
    FormRow,
    FormSelector,
    FormTextInput,
    RemoveButton,
    Table,
    TableHeaderDataType,
} from "@/components";
import {
    SubmitHandler,
    useFieldArray,
    useForm,
    useWatch,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMemo, useState, useEffect } from "react";
import { ErrorMessageType, FeeType, SnackbarDataType } from "@/types";
import { FeeTypesAPI } from "@/services";
import useSWR from "swr";
import { Box, TableCell, TableRow, Typography } from "@mui/material";
import { dialogSchema } from "../utils/FeeSetUpSchema";

type DialogFormInput = yup.InferType<typeof dialogSchema>;

const TableHeaderData: TableHeaderDataType[] = [
    { text: "Installment Count" },
    { text: "First Payment Required" },
    { text: "Amount" },
    { text: "Due Date" },
    { text: "actions" },
];

type UpdateFeeSetUpProps = {
    open?: boolean;
    onClose?: () => void;
    onAddItem?: (item: any) => void;
    existingData?: any;
};

export default function UpdateFeeSetUp({
    open = false,
    onClose,
    onAddItem,
    existingData,
}: UpdateFeeSetUpProps) {
    const {
        reset,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<DialogFormInput>({
        resolver: yupResolver(dialogSchema),

        defaultValues: existingData || {
            feeTypeId: undefined,
            totalAmount: undefined,
            firstPaymentRequired: false,
            installmentAllowed: false,
            installmentCount: undefined,
            feeSetupItemInstallments: [],
        },
    });

    // Reset form when dialog opens or existing data changes
    useEffect(() => {
        if (open && existingData) {
            reset({
                feeTypeId: existingData.feeTypeId,
                totalAmount: existingData.totalAmount,
                firstPaymentRequired: existingData.firstPaymentRequired,
                installmentAllowed: existingData.installmentAllowed,
                installmentCount: existingData.installmentCount,
                feeSetupItemInstallments:
                    existingData.feeSetupItemInstallments &&
                        existingData.feeSetupItemInstallments.length > 0
                        ? existingData.feeSetupItemInstallments
                        : existingData.installmentAllowed
                            ? [
                                {
                                    installmentNo: 1,
                                    amount: 0,
                                    firstPaymentRequired: false,
                                    dueDate: "",
                                },
                            ]
                            : [],
            });
        } else if (open) {
            reset({
                feeTypeId: undefined,
                totalAmount: undefined,
                firstPaymentRequired: false,
                installmentAllowed: false,
                installmentCount: undefined,
                feeSetupItemInstallments: [],
            });
        }
    }, [open, reset, existingData]);

    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const onSubmit: SubmitHandler<DialogFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            // Validate that total amount matches sum of installment amounts if installments are allowed
            if (
                formData.installmentAllowed &&
                formData.feeSetupItemInstallments &&
                formData.feeSetupItemInstallments.length > 0
            ) {
                const totalInstallmentAmount = formData.feeSetupItemInstallments.reduce(
                    (sum, installment) => sum + (installment.amount || 0),
                    0,
                );
                if (totalInstallmentAmount !== formData.totalAmount) {
                    setErrMsg({
                        open: true,
                        title: "Validation Error",
                        error: `Total amount (${formData.totalAmount}) does not match the sum of installment amounts (${totalInstallmentAmount}). Please ensure the amounts add up correctly.`,
                    });
                    setOpenOverlayLoading(false);
                    return;
                }
            }

            // Convert string booleans to actual booleans for parent form
            const processedData = {
                ...formData,
                firstPaymentRequired:
                    typeof formData.firstPaymentRequired === "boolean"
                        ? formData.firstPaymentRequired
                        : formData.firstPaymentRequired === "true"
                            ? true
                            : false,
                installmentAllowed:
                    typeof formData.installmentAllowed === "boolean"
                        ? formData.installmentAllowed
                        : formData.installmentAllowed === "true"
                            ? true
                            : false,
                installmentCount: formData.installmentAllowed
                    ? formData.feeSetupItemInstallments?.length || 0
                    : formData.installmentCount,
            };

            // Add the item to the parent form
            if (onAddItem) {
                // Set installmentCount based on actual installments when allowed, otherwise 1 for total amount
                const finalData = {
                    ...processedData,
                    installmentCount: processedData.installmentAllowed 
                        ? (processedData.feeSetupItemInstallments?.length || 1)
                        : (processedData.totalAmount ? 1 : 0)
                };
                onAddItem(finalData);
            }
            setSnackbar({
                open: true,
                text: "Fee setup item updated successfully",
                type: "success",
            });

            // Reset form and close dialog
            reset();
            if (onClose) {
                onClose();
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Failed to update fee setup item.",
                error,
            });
        } finally {
            setOpenOverlayLoading(false);
        }
    };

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

    const { fields, append, remove, update } = useFieldArray({
        control,
        name: "feeSetupItemInstallments",
    });

    const installmentCount = useWatch({ control, name: "installmentCount" }) || 0;
    const feeTypeId = useWatch({ control, name: "feeTypeId" });
    const totalAmount = useWatch({ control, name: "totalAmount" });
    const installmentAllowed = useWatch({ control, name: "installmentAllowed" });
    const feeSetupItemInstallments = useWatch({
        control,
        name: "feeSetupItemInstallments",
        defaultValue: [],
    });

    // Auto-add default installment when installment allowed is checked and no installments exist

    useEffect(() => {
        if (installmentAllowed && fields.length === 0) {
            append({
                installmentNo: 1,
                amount: 0,
                firstPaymentRequired: false,
                dueDate: "",
            });
        }
    }, [installmentAllowed, fields.length, append]);

    // Check if all required fields are filled

    const isFormValid = () => {
        console.log("Validation check:", {
            feeTypeId,
            totalAmount,
            installmentAllowed,
            installmentCount,
            feeSetupItemInstallments,
            fieldsLength: fields.length,
        });

        // If installment is not allowed, enable save button with just basic fields

        if (!installmentAllowed) {
            const isValid = !!(feeTypeId && totalAmount && totalAmount > 0);
            return isValid;
        }

        // If installment is allowed, check all fields including installments
        if (!feeTypeId || !totalAmount || totalAmount <= 0) {
            return false;
        }

        // Check installment details
        if (
            fields.length === 0 ||
            !feeSetupItemInstallments ||
            feeSetupItemInstallments.some(
                (installment) =>
                    !installment.amount ||
                    installment.amount <= 0 ||
                    !installment.dueDate,
            )
        ) {
            return false;
        }
        return true;
    };

    const handleAddFeeSetup = () => {
        const currentCount = fields.length;
        const newInstallmentNo = currentCount + 1;

        append({
            installmentNo: newInstallmentNo,
            amount: 0,
            firstPaymentRequired: false,
            dueDate: "",
        });
    };

    const handleRemoveSetup = (index: number) => {
        remove(index);
        // Renumber remaining installments after a short delay
        setTimeout(() => {
            const currentFields = fields.filter((_, idx) => idx !== index);
            currentFields.forEach((field, idx) => {
                update(idx, { ...field, installmentNo: idx + 1 });
            });
        }, 10);
    };

    // Inject CSS for dialog width override

    useEffect(() => {
        const styleId = "fee-setup-dialog-styles";
        let styleElement = document.getElementById(styleId);
        if (!styleElement) {
            styleElement = document.createElement("style");
            styleElement.id = styleId;
            styleElement.textContent = `
                .MuiDialog-root .MuiDialog-paper,
                .MuiPaper-root.MuiDialog-paper {
                    width: 50vw !important;
                    max-width: 50vw !important;
                }
            `;
            document.head.appendChild(styleElement);
        }

        return () => {
            const elementToRemove = document.getElementById(styleId);

            if (elementToRemove && elementToRemove.parentNode) {
                elementToRemove.parentNode.removeChild(elementToRemove);
            }
        };
    }, []);

    return (
        <FormDialog
            open={open}
            title="Fee Set Up Item"
            subTitle="Update fee set up item information"
            onSubmit={handleSubmit(onSubmit)}
            onClose={onClose}
            openOverlayLoading={openOverlayLoading}
            snackbar={snackbar}
            onCloseSnackbar={() => setSnackbar({ open: false })}
            disabledSaveBtn={false}
            contentWrapperStyle={{ width: "50vw" }}
        >
            <Box>
                <Box sx={{ width: 600, marginBottom: 2 }}>
                    <FormSelector
                        name="feeTypeId"
                        control={control}
                        label="Fee Type"
                        options={[
                            { label: "please choose fee type", value: undefined },

                            ...feeTypeOptions,
                        ]}
                    />
                </Box>

                <Box sx={{ width: 600 }}>
                    <FormRow>
                        <Box sx={{ width: 300 }}>
                            <FormFieldContainer>
                                <Typography variant="body2" sx={{ mb: 1 }}>
                                    First Payment Required
                                </Typography>

                                <FormCheckbox
                                    name="firstPaymentRequired"
                                    control={control}
                                    label=""
                                />
                            </FormFieldContainer>
                        </Box>

                        <Box sx={{ width: 300 }}>
                            <FormFieldContainer>
                                <FormTextInput
                                    name="totalAmount"
                                    control={control}
                                    label="Total Amount"
                                />
                            </FormFieldContainer>
                        </Box>
                    </FormRow>
                </Box>

                <FormRow>
                    <FormFieldContainer>
                        <Box sx={{ width: 200 }}>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                                Installment Allowed
                            </Typography>

                            <FormCheckbox
                                name="installmentAllowed"
                                control={control}
                                label=""
                            />
                        </Box>
                    </FormFieldContainer>
                </FormRow>
                {installmentAllowed && (
                    <Box>
                        <Box>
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
                                    Installments
                                </Typography>

                                <AddButton onClick={handleAddFeeSetup} />
                            </Box>

                            <Table
                                headerData={TableHeaderData}
                                totalLength={fields.length}
                                visiblePagination={false}
                            >
                                {fields.map((field, index) => {
                                    return (
                                        <TableRow key={field.id}>
                                            <TableCell sx={{ width: 100, minWidth: 80 }}>
                                                <Typography
                                                    variant="body2"
                                                    sx={{ textAlign: "center" }}
                                                >
                                                    {field.installmentNo}
                                                </Typography>
                                            </TableCell>

                                            <TableCell sx={{ width: 100, minWidth: 100 }}>
                                                <FormCheckbox
                                                    name={`feeSetupItemInstallments.${index}.firstPaymentRequired`}
                                                    control={control}
                                                    label=""
                                                />
                                            </TableCell>

                                            <TableCell sx={{ width: 150, minWidth: 150 }}>
                                                <FormTextInput
                                                    name={`feeSetupItemInstallments.${index}.amount`}
                                                    control={control}
                                                    label=""
                                                />
                                            </TableCell>

                                            <TableCell sx={{ width: 80, minWidth: 80 }}>
                                                <FormDatePicker
                                                    name={`feeSetupItemInstallments.${index}.dueDate`}
                                                    control={control}
                                                    label=""
                                                />
                                            </TableCell>

                                            <TableCell
                                                sx={{ width: 60, minWidth: 50 }}
                                                align="center"
                                            >
                                                {fields.length > 0 && (
                                                    <RemoveButton
                                                        onClick={() => handleRemoveSetup(index)}
                                                    />
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </Table>
                        </Box>
                    </Box>
                )}

                <ErrorMessage
                    open={errMsg.open}
                    error={errMsg.error}
                    title={errMsg.title}
                    onClose={() => setErrMsg({ open: false })}
                />
            </Box>
        </FormDialog>
    );
}
