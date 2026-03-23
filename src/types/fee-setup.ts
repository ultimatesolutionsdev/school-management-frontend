export type FeeSetUp = {
    id: number,
    name: string,
    academicYearId: number,
    gradeId: number,
    studentType: "Old" | "New",
    feeSetupItems: FeeSetupItems[],
}

export type FeeSetupItems = {
    id: number,
    feeTypeId: number,
    totalAmount: number,
    installmentAllowed: boolean,
    installmentCount?: number,
    firstPaymentRequired: boolean,
    feeSetupItemInstallments?: FeeSetupItemInstallment[]
}

export type FeeSetupItemInstallment = {
    id: number,
    installmentNo: number,
    amount: number,
    firstPaymentRequired: boolean,
    dueDate: string
}