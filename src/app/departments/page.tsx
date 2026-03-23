"use client";
import {
  AddButton,
  DeleteConfirmation,
  EditButton,
  OverlayLoading,
  RemoveButton,
  SnackbarMessage,
  Table,
  TableHeaderDataType,
} from "@/components";
import { Box, TableCell, TableRow } from "@mui/material";
import AddDepartment from "./components/AddDepartment";
import UpdateDepartment from "./components/UpdateDepartment";
import { useEffect, useMemo, useState } from "react";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { DepartmentAPI, GetDepartmentListRes } from "@/services";
import { paginateArr, getTableRowNo } from "@/utils";
import {
  Department,
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Name" },
  { text: "Action", style: { textAlign: "center" } },
];

export default function DepartmentListPage() {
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
    data: departments,
    isLoading,
    mutate,
    error,
  } = useSWR<GetDepartmentListRes>("/api/departments", () =>
    DepartmentAPI.getList(),
  );

  useEffect(() => {
    setTitle("Department");
  }, []);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };
  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteDepartment = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await DepartmentAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Academic year is successfully deleted.",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to delete Department.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const tableData = useMemo(() => {
    const tmpTableData = departments || [];
    return paginateArr({ data: tmpTableData, pageNo: page });
  }, [page, departments]);
  const totalLength = departments?.length || 0;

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
            <TableCell align="right" width={60}>
              {getTableRowNo(page, index)}
            </TableCell>
            <TableCell>{rowData.name}</TableCell>
            <TableCell align="center" width={150}>
              <EditButton
                onClick={() => {
                  setUpdatedRowId(rowData.id);
                  setOpenUpdateForm(true);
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
      <AddDepartment
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />

      <UpdateDepartment
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        departmentId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />

      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteDepartment}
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
