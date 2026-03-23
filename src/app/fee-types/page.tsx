"use client"

import { AddButton, DeleteConfirmation, EditButton, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType } from "@/components"
import { Box, TableCell, TableRow } from "@mui/material"
import { useEffect, useMemo, useState } from "react"
import AddFeeType from "./components/AddFeeName"
import UpdateFeesName from "./components/UpdateFeeName"
import { useHeader } from "@/contexts"
import { DeleteConfirmationType, ErrorMessageType, SnackbarDataType } from "@/types"
import useSWR from "swr"
import { FeeTypesAPI, GetFeeTypesListRes } from "@/services/fee-type"
import { getTableRowNo, paginateArr } from "@/utils"

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No", style: { textAlign: "right", width: 50 } },
    { text: "Fee Name" },
    { text: "Action", style: { textAlign: "center" } },
]

export default function FeeTypesListPage() {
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
        data: feesTypes,
        isLoading,
        error,
        mutate
    } = useSWR<GetFeeTypesListRes>("/fee-types", () =>
        FeeTypesAPI.getList(),
    )
    useEffect(() => {
        setTitle("Fee Name")
    }, [])

    const handleOnCreateSuccess = async () => {
        await mutate();
    }
    const handleOnUpdateSuccess = async () => {
        await mutate();
    }
    const deleteFeeName = async () => {
        try {
            setDelConf({ open: false })
            if (delConf.deletedId) {
                setOpenOverlayLoading(true)
                const res = await FeeTypesAPI.delete(delConf.deletedId)
                await mutate();
                setSnackbar({
                    open: true,
                    text: res.message || "Fee Name is successfully deleted.",
                    type: "success"
                })
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to delete Fee Name",
                error
            })
        } finally {
            setOpenOverlayLoading(false)
        }
    }
    const tableData = useMemo(() => {
        const tmpTableData = feesTypes || [];
        return paginateArr({ data: tmpTableData, pageNo: page })
    }, [page, feesTypes]);
    const totalLength = feesTypes?.length || 0;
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
            <AddFeeType
                open={openAddForm}
                onClose={() => setOpenAddForm(false)}
                onCreateSuccess={handleOnCreateSuccess}
            />
            <UpdateFeesName
                open={openUpdateForm}
                onClose={() => setOpenUpdateForm(false)}
                onUpdateSuccess={handleOnUpdateSuccess}
                feeNameId={updatedRowId}
            />
            <DeleteConfirmation
                open={delConf.open}
                message={delConf.message}
                onDelete={deleteFeeName}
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
