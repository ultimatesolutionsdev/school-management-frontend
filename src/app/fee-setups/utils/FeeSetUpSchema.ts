import * as yup from "yup";

export const schema = yup.object({
  name: yup.string().required("Name is required"),
  academicYearId: yup.number().required("Academic Year is required"),
  gradeId: yup.number().required("Grade is required"),
  studentTypeId: yup.string().required("Student Type is required"),
  feeSetupItems: yup
    .array()
    .of(
      yup.object({
        feeTypeId: yup.number().required("Fee Type is required"),
        totalAmount: yup
          .number()
          .typeError("Total Amount must be a number")
          .moreThan(0, "Total Amount must be greater than 0")
          .required("Total Amount is required"),
        installmentAllowed: yup
          .boolean()
          .required("Installment Allowed is required"),
        installmentCount: yup
          .number()
          .typeError("Installment count must be a number")
          .optional(),
        firstPaymentRequired: yup
          .boolean()
          .required("First Payment Required is required"),
        feeSetupItemInstallments: yup
          .array()
          .of(
            yup.object({
              installmentNo: yup
                .number()
                .required("Installment Number is required"),
              amount: yup
                .number()
                .typeError("Amount must be a number")
                .moreThan(0, "Amount must be greater than 0")
                .required("Amount is required"),
              firstPaymentRequired: yup
                .boolean()
                .required("First Payment Required is required"),
              dueDate: yup.string().required("Due Date is required"),
            }),
          )
          .optional(),
      }),
    )
    .required("Fee Setup Items is required"),
});

export const dialogSchema = yup.object({
  feeTypeId: yup.number().required("Fee Type is required"),
  totalAmount: yup
    .number()
    .typeError("Total Amount must be a number")
    .moreThan(0, "Total Amount must be greater than 0")
    .required("Total Amount is required"),
  firstPaymentRequired: yup
    .boolean()
    .required("First Payment Required is required"),
  installmentAllowed: yup.boolean().required("Installment Allowed is required"),
  installmentCount: yup
    .number()
    .typeError("Installment count must be a number")
    .optional(),
  feeSetupItemInstallments: yup
    .array()
    .of(
      yup.object({
        installmentNo: yup.number().required("Installment Number is required"),
        amount: yup
          .number()
          .typeError("Amount must be a number")
          .moreThan(0, "Amount must be greater than 0")
          .required("Amount is required"),
        firstPaymentRequired: yup
          .boolean()
          .required("First Payment Required is required"),
        dueDate: yup.string().required("Due Date is required"),
      }),
    )
    .optional(),
});
