"use client"

import { AddButton, DeleteConfirmation, EditButton, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType } from "@/components"
import { Box, TableCell, TableRow } from "@mui/material"
import { useEffect, useMemo, useState } from "react"
import { useHeader } from "@/contexts"
import { DeleteConfirmationType, ErrorMessageType, SnackbarDataType } from "@/types"
import useSWR from "swr"
import { getTableRowNo, paginateArr } from "@/utils"
import { SchoolFunctionsAPI } from "@/services/school-function/school-function.api"
import { GetSchoolFunctionsListRes } from "@/services/school-function/school-function.type"
import AddSchoolFunction from "./components/AddSchoolFunction"
import { Update } from "@mui/icons-material"
import UpdateSchoolFunction from "./components/UpdateSchoolFunction"

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No", style: { textAlign: "right", width: 50 } },
    { text: "Name" },
    { text: "Group Name" },
    { text: "Function Code" },
    { text: "Action", style: { textAlign: "center" } },
]

export default function SchoolFunctionsListPage() {
    const [openAddForm, setOpenAddForm] = useState(false)
    const [openUpdateForm, setOpenUpdateForm] = useState(false)
    const { setTitle } = useHeader()
    const [page, setPage] = useState(1);
    const [updatedRowId, setUpdatedRowId] = useState<number | null>(null);
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [delConf, setDelConf] = useState<DeleteConfirmationType>({
        open: false,
    });
    const {
        data: schoolFunctions,
        isLoading,
        error,
        mutate
    } = useSWR<GetSchoolFunctionsListRes>("/school-functions", () =>
        SchoolFunctionsAPI.getList(),
    )
    useEffect(() => {
        setTitle("School Function")
    }, [])

    const handleOnCreateSuccess = async () => {
        await mutate();
    }
    const handleOnUpdateSuccess = async () => {
        await mutate();
    }
    const deleteSchoolFunction = async () => {
        try {
            setDelConf({ open: false })
            if (delConf.deletedId) {
                setOpenOverlayLoading(true)
                const res = await SchoolFunctionsAPI.delete(delConf.deletedId)
                await mutate();
                setSnackbar({
                    open: true,
                    text: res.message || "School Function is successfully deleted.",
                    type: "success"
                })
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to delete School Function",
                error
            })
        } finally {
            setOpenOverlayLoading(false)
        }
    }
    const tableData = useMemo(() => {
        const tmpTableData = schoolFunctions || [];
        return paginateArr({ data: tmpTableData, pageNo: page })
    }, [page, schoolFunctions]);
    const totalLength = schoolFunctions?.length || 0;
    return (
        <Box>
            <AddButton onClick={() => setOpenAddForm(true)} />
            <Table
                headerData={TableHeaderData}
                totalLength={totalLength}
                openLoading={isLoading}
                onChangePage={(newPage) => setPage(newPage)}
                page={page}
            >
                {tableData.map((rowData, index) => (
                    <TableRow key={rowData.id}>
                        <TableCell align="right" width={60}>{getTableRowNo(page, index)}</TableCell>
                        <TableCell>{rowData.name}</TableCell>
                        <TableCell>{rowData.groupName}</TableCell>
                        <TableCell>{rowData.functionCode}</TableCell>
                        <TableCell align="center" width={150}>
                            <EditButton
                                onClick={() => {
                                    setOpenUpdateForm(true);
                                    setUpdatedRowId(rowData.id);
                                }
                                }
                            />
                            <RemoveButton
                                onClick={() => {
                                    setDelConf({
                                        open: true,
                                        message: `Are you sure want to delete ${rowData.name}?`,
                                        deletedId: rowData.id
                                    })
                                }}
                            />
                        </TableCell>
                    </TableRow>
                ))}
            </Table>
            <AddSchoolFunction
                open={openAddForm}
                onClose={() => setOpenAddForm(false)}
                onCreateSuccess={handleOnCreateSuccess}
            />
            <UpdateSchoolFunction
                open={openUpdateForm}
                onClose={() => setOpenUpdateForm(false)}
                onUpdateSuccess={handleOnUpdateSuccess}
                schoolFunctionId={updatedRowId}
            />
            <DeleteConfirmation
                open={delConf.open}
                message={delConf.message}
                onDelete={deleteSchoolFunction}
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
