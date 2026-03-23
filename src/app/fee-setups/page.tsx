"use client";
import { AddButton, DeleteConfirmation, EditButton, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType } from "@/components";
import { FeeSetupAPI, GetFeeSetupListRes } from "@/services/fee-setup";
import { DeleteConfirmationType, ErrorMessageType, SnackbarDataType } from "@/types";
import { getTableRowNo, paginateArr } from "@/utils";
import { Box, TableCell, TableRow } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { useHeader } from "@/contexts/HeaderContext";

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No", style: { textAlign: "right" }, width: 50 },
    { text: "Name" },
    { text: "Academic Year" },
    { text: "Grade" },
    { text: "Student Type" },
    { text: "Action", style: { textAlign: "center" } }
]

export default function FeeSetupsPage() {
    const [delConf, setDelConf] = useState<DeleteConfirmationType>({ open: false });
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [page, setPage] = useState(1);
    const router = useRouter();
    const { setTitle } = useHeader();
    const {
        data: feeSetups,
        isLoading,
        mutate
    } = useSWR<GetFeeSetupListRes>("api/fee-setup", () => FeeSetupAPI.getList());

    useEffect(() => {
        setTitle("Fee Setups");
    }, []);

    const deleteFeeSetup = async (id?: number) => {
        try {
            setDelConf({ open: false });
            if (!id) return;
            setOpenOverlayLoading(true);
            const res = await FeeSetupAPI.delete(id);
            await mutate();
            setSnackbar({
                open: true,
                text: res?.message || "Fee setup is successfully deleted.",
                type: "success",
            })
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Failed to delete fee setup.",
                error
            })
        } finally {
            setOpenOverlayLoading(false);
        }
    }

    const tableData = useMemo(() => {
        const tmpTableData = feeSetups || [];
        return paginateArr({ data: tmpTableData, pageNo: page });
    }, [feeSetups, page]);

    const totalLength = feeSetups?.length || 0;

    return (
        <Box>
            <AddButton onClick={() => router.push("/fee-setups/create")} />
            <Table
                headerData={TableHeaderData}
                totalLength={totalLength}
                openLoading={isLoading}
                onChangePage={(newPage) => setPage(newPage)}
                page={page}
            >
                {tableData.map((rowData, index) => (
                    <TableRow key={rowData.id}>
                        <TableCell align="right" width={60}>
                            {getTableRowNo(page, index)}
                        </TableCell>
                        <TableCell>{rowData.name}</TableCell>
                        <TableCell>{rowData.academicYear.name}</TableCell>
                        <TableCell>{rowData.grade.name}</TableCell>
                        <TableCell>{rowData.studentType}</TableCell>
                        <TableCell align="center" width={150}>
                            <EditButton
                                onClick={() => {
                                    router.push(`/fee-setups/${rowData.id}/edit`);
                                }}
                            />
                            <RemoveButton
                                onClick={() => {
                                    setDelConf({
                                        open: true,
                                        message: `Are you sure want to delete ${rowData.name}?`,
                                        deletedId: rowData.id,
                                    });
                                }}
                            />
                        </TableCell>
                    </TableRow>
                ))}

            </Table>
            <DeleteConfirmation
                open={delConf.open}
                message={delConf.message}
                onDelete={() => deleteFeeSetup(delConf.deletedId)}
                onClose={() => setDelConf({ open: false })}
            />
            {openOverlayLoading && <OverlayLoading />}
            <SnackbarMessage
                snackbar={snackbar}
                handleOnClose={() => setSnackbar({ open: false })}
            />
        </Box>
    );
}
