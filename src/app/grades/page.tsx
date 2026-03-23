"use client";

import { useEffect, useMemo, useState } from "react";
import { Box, TableCell, TableRow } from "@mui/material";
import AddGrade from "./components/AddGrade";
import UpdateGrade from "./components/UpdateGrade";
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
import { useHeader } from "@/contexts";
import { DeleteConfirmationType, ErrorMessageType, SnackbarDataType } from "@/types";
import { GetGradeListRes, GradeAPI } from "@/services/grade";
import useSWR from "swr";
import { getTableRowNo, paginateArr } from "@/utils";


const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Grade" },
  { text: "Action", style: { textAlign: "center" } },
];

export default function GradeListPage() {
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
    data: grades,
    isLoading,
    mutate,
    error,
  } = useSWR<GetGradeListRes>("/api/grades", () =>
    GradeAPI.getList(),
  );

  useEffect(() => {
    setTitle("Grade");
  }, [setTitle]);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };

  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteGrade = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true)
        const res = await GradeAPI.delete(delConf.deletedId)
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Grade is successfully deleted.",
          type: "success",
        })
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to delete Grade.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  }
  const tableData = useMemo(() => {
    const tmpTableData = grades || [];
    return paginateArr({ data: tmpTableData, pageNo: page });
  }, [page, grades]);
  const totalLength = grades?.length || 0;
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
      <AddGrade
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />
      <UpdateGrade
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        gradeId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />
      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteGrade}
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