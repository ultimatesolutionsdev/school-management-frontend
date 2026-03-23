"use client";
import { AddButton, DeleteConfirmation, EditButton, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType } from "@/components";
import { useHeader } from "@/contexts/HeaderContext";
import { DeleteConfirmationType } from "@/types/delete-confirmation";
import { ErrorMessageType } from "@/types/error-message";
import { SnackbarDataType } from "@/types/snackbar";
import { getTableRowNo, paginateArr } from "@/utils";
import { Box, TableCell, TableRow } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import { GetUserTemplateListRes, UserTemplateAPI } from "@/services";

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No.", style: { textAlign: "right", width: 50 } },
    { text: "Name" },
    { text: "User Role" },
    { text: "Action", style: { textAlign: "center" } },
];
export default function UserTemplateListPage() {
    const router = useRouter();
    const { setTitle } = useHeader();
    const [page, setPage] = useState(1);
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [delConf, setDelConf] = useState<DeleteConfirmationType>({
        open: false,
    });
    const {
        data: userTemplates,
        isLoading,
        mutate,
        error,
    } = useSWR<GetUserTemplateListRes>("/api/user-templates", () =>
        UserTemplateAPI.getList(),
    );
    useEffect(() => {
        setTitle("User Templates");
    }, []);

    const deleteUserTemplate = async (id?: number) => {
        try {
            setDelConf({ open: false });
            if (!id) return;
            setOpenOverlayLoading(true);
            const res = await UserTemplateAPI.delete(id);
            await mutate();
            setSnackbar({
                open: true,
                text: res?.message || "User template is successfully deleted.",
                type: "success",
            });
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to delete User Template.",
                error,
            });
        } finally {
            setOpenOverlayLoading(false);
        }
    };

    const tableData = useMemo(() => {
        const tmpTableData = userTemplates || [];
        return paginateArr({ data: tmpTableData, pageNo: page });
    }, [userTemplates, page]);

    const totalLength = useMemo(() => {
        const tmpTableData = userTemplates || [];
        return tmpTableData.length;
    }, [userTemplates]);

    return (
        <Box>
            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                <AddButton onClick={() => router.push('/user-templates/create')} />
            </Box>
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
                        <TableCell>{rowData.userRole.name}</TableCell>
                        <TableCell align="center" width={150}>
                            <EditButton
                                onClick={() => {
                                    router.push(`/user-templates/${rowData.id}/edit`);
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
                onDelete={() => deleteUserTemplate(delConf.deletedId)}
                onClose={() => setDelConf({ open: false })}
            />
            {openOverlayLoading && <OverlayLoading />}
            <SnackbarMessage
                snackbar={snackbar}
                handleOnClose={() => setSnackbar({ open: false })}
            />
        </Box>
    )
}