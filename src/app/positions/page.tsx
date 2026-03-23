"use client";
import { AddButton, DeleteConfirmation, EditButton, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType } from "@/components";
import { useHeader } from "@/contexts";
import { PositionAPI } from "@/services/position/position.api";
import { GetPositionsListRes } from "@/services/position/position.type";
import { DeleteConfirmationType, ErrorMessageType, SnackbarDataType } from "@/types";
import { getTableRowNo, paginateArr } from "@/utils/pagination";
import Box from "@mui/material/Box";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import AddPosition from "./components/AddPosition";
import UpdatePosition from "./components/UpdatePosition";

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No.", style: { textAlign: "right", width: 60 } },
    { text: "Name", style: { textAlign: "left" } },
    { text: "Action", style: { textAlign: "center", width: 150 } },
];

export default function PositionListPage() {
    const [openAddForm, setOpenAddForm] = useState(false);
    const [openUpdateForm, setOpenUpdateForm] = useState(false);
    const { setTitle } = useHeader();
    const [page, setPage] = useState(1);
    const [updatedRowId, setUpdatedRowId] = useState<number | null>(null);
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

    const [delConf, setDelConf] = useState<DeleteConfirmationType>({
        open: false,
    });
    const {
        data: positions,
        isLoading,
        mutate,
        error,
    } = useSWR<GetPositionsListRes>("/api/positions", () =>
        PositionAPI.getList(),
    );

    useEffect(() => {
        setTitle("Position")
    }, [])

    const handleOnCreateSuccess = async () => {
        await mutate();
    }
    const handleOnUpdateSuccess = async () => {
        await mutate();
    }
    const deletePosition = async () => {
        try {
            setDelConf({ open: false })
            if (delConf.deletedId) {
                setOpenOverlayLoading(true)
                const res = await PositionAPI.delete(delConf.deletedId)
                await mutate();
                setSnackbar({
                    open: true,
                    text: res.message || "Position is successfully deleted.",
                    type: "success"
                })
            }
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to delete Position",
                error
            })
        } finally {
            setOpenOverlayLoading(false)
        }
    }
    const tableData = useMemo(() => {
        const tmpTableData = positions || [];
        return paginateArr({ data: tmpTableData, pageNo: page })
    }, [page, positions]);

    const totalLength = positions?.length || 0;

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
                        <TableCell align="right">{getTableRowNo(page, index)}</TableCell>
                        <TableCell align="left">{rowData.name}</TableCell>
                        <TableCell align="center">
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
            <AddPosition
                open={openAddForm}
                onClose={() => setOpenAddForm(false)}
                onCreateSuccess={handleOnCreateSuccess}
            />
            <UpdatePosition
                open={openUpdateForm}
                onClose={() => setOpenUpdateForm(false)}
                onUpdateSuccess={handleOnUpdateSuccess}
                positionId={updatedRowId}
            />
            <DeleteConfirmation
                open={delConf.open}
                message={delConf.message}
                onDelete={deletePosition}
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