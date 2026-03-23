"use client";
import { AddButton, DeleteConfirmation, EditButton, OverlayLoading, RemoveButton, SnackbarMessage, Table, TableHeaderDataType } from "@/components";
import { useHeader } from "@/contexts/HeaderContext";
import { EmployeeAPI, GetEmployeeListRes } from "@/services/employee";
import { DeleteConfirmationType } from "@/types/delete-confirmation";
import { ErrorMessageType } from "@/types/error-message";
import { SnackbarDataType } from "@/types/snackbar";
import { getTableRowNo, paginateArr } from "@/utils";
import { Box, FormControl, Select, TableCell, TableRow, MenuItem, Typography, } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No.", style: { textAlign: "right", width: 50 } },
    { text: "Name" },
    { text: "Code" },
    { text: "Joined Date" },
    { text: "Phone Number" },
    { text: "Role" },
    { text: "Position" },
    { text: "Status" },
    { text: "Action", style: { textAlign: "center" } },
];
export default function EmployeeListPage() {
    const router = useRouter();
    const { setTitle } = useHeader();
    const [page, setPage] = useState(1);
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [delConf, setDelConf] = useState<DeleteConfirmationType>({
        open: false,
    });
    const [filterOption, setFilterOption] = useState("All");
    const {
        data: employees,
        isLoading,
        mutate,
        error,
    } = useSWR<GetEmployeeListRes>("/api/employees", () =>
        EmployeeAPI.getList(),
    );
    useEffect(() => {
        setTitle("Employees");
    }, []);

    const deleteEmployee = async (id?: number) => {
        try {
            setDelConf({ open: false });
            if (!id) return;
            setOpenOverlayLoading(true);
            const res = await EmployeeAPI.delete(id);
            await mutate();
            setSnackbar({
                open: true,
                text: res?.message || "Employee is successfully deleted.",
                type: "success",
            });
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Fail to delete Employee.",
                error,
            });
        } finally {
            setOpenOverlayLoading(false);
        }
    };

    const tableData = useMemo(() => {
        const tmpTableData = employees || [];
        const filtered = filterOption === "All" ? tmpTableData : tmpTableData.filter((r) => r.employeeType === filterOption);
        return paginateArr({ data: filtered, pageNo: page });
    }, [employees, page, filterOption]);

    const totalLength = useMemo(() => {
        const tmpTableData = employees || [];
        return filterOption === "All" ? tmpTableData.length : tmpTableData.filter((r) => r.employeeType === filterOption).length;
    }, [employees, filterOption]);

    return (
        <Box>
            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                <FormControl sx={{ maxWidth: 300 }} size="small">
                    <Select
                        id="filter-select"
                        value={filterOption}
                        onChange={(e) => {
                            setFilterOption(e.target.value);
                            setPage(1);
                        }}
                        sx={{ minWidth: 120 }}
                    >
                        <MenuItem value="All">All</MenuItem>
                        <MenuItem value="employee">Employee</MenuItem>
                        <MenuItem value="teacher">Teacher</MenuItem>
                        <MenuItem value="driver">Driver</MenuItem>
                    </Select>
                </FormControl>
                <AddButton onClick={() => router.push('/employees/create')} />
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
                        <TableCell>{rowData.employeeCode}</TableCell>
                        <TableCell>{new Date(rowData.joinDate).toLocaleDateString('en-GB').replace(/\//g, '.')}</TableCell>
                        <TableCell>{rowData.phone}</TableCell>
                        <TableCell>{rowData.employeeType}</TableCell>
                        <TableCell>{rowData.position?.name}</TableCell>
                        <TableCell>
                            <Typography
                                sx={{
                                    fontSize: "14px",
                                    fontWeight: "bold",
                                    color: "#169B0E",
                                    cursor: "not-allowed",
                                    disable: "true",
                                    "&:hover": {
                                        color: "#999999",
                                    },
                                }}
                            >
                                Active
                            </Typography>
                        </TableCell>
                        <TableCell align="center" width={150}>
                            <EditButton
                                onClick={() => {
                                    router.push(`/employees/${rowData.id}/edit`);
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
                onDelete={() => deleteEmployee(delConf.deletedId)}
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