"use client"

import { AddButton, DeleteConfirmation, EditButton, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType } from "@/components"
import { Box, TableCell, TableRow } from "@mui/material"
import { useEffect, useMemo, useState } from "react"
import { useHeader } from "@/contexts"
import { DeleteConfirmationType, ErrorMessageType, SnackbarDataType } from "@/types"
import useSWR from "swr"
import { getTableRowNo, paginateArr } from "@/utils"
import { UserRolesAPI } from "@/services/user-role/user-role.api"
import { GetUserRolesListRes } from "@/services/user-role/user-role.type"
import AddUserRole from "./components/AddUserRole"
import UpdateUserRole from "./components/UpdateUserRole"

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No", style: { textAlign: "right", width: 50 } },
    { text: "User Role" },
    { text: "Action", style: { textAlign: "center" } },
]

export default function UserRoleListPage() {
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
        data: userRoles,
        isLoading,
        error,
        mutate
    } = useSWR<GetUserRolesListRes>("/user-roles", () =>
        UserRolesAPI.getList(),
    )
    useEffect(() => {
        setTitle("User Role")
    }, [])

    const handleOnCreateSuccess = async () => {
        await mutate();
    }
    const handleOnUpdateSuccess = async () => {
        await mutate();
    }
    const deleteUserRole = async () => {
        try {
            setDelConf({ open: false })
            if (delConf.deletedId) {
                setOpenOverlayLoading(true)
                const res = await UserRolesAPI.delete(delConf.deletedId)
                await mutate();
                setSnackbar({
                    open: true,
                    text: res.message || "User Role is successfully deleted.",
                    type: "success"
                })
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to delete User Role",
                error
            })
        } finally {
            setOpenOverlayLoading(false)
        }
    }
    const tableData = useMemo(() => {
        const tmpTableData = userRoles || [];
        return paginateArr({ data: tmpTableData, pageNo: page })
    }, [page, userRoles]);
    const totalLength = userRoles?.length || 0;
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
            <AddUserRole
                open={openAddForm}
                onClose={() => setOpenAddForm(false)}
                onCreateSuccess={handleOnCreateSuccess}
            />
            <UpdateUserRole
                open={openUpdateForm}
                onClose={() => setOpenUpdateForm(false)}
                onUpdateSuccess={handleOnUpdateSuccess}
                userRoleId={updatedRowId}
            />
            <DeleteConfirmation
                open={delConf.open}
                message={delConf.message}
                onDelete={deleteUserRole}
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
