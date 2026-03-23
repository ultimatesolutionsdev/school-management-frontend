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
import AddSubject from "./components/AddSubject";
import UpdateSubject from "./components/UpdateSubject";
import { useEffect, useMemo, useState } from "react";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { SubjectAPI, GetSubjectListRes } from "@/services";
import { paginateArr, getTableRowNo } from "@/utils";
import {
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Subject Name" },
  { text: "Subject Code" },
  { text: "Actions", style: { textAlign: "center" } },
];

export default function SubjectListPage() {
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
    data: subjects,
    isLoading,
    mutate,
    error,
  } = useSWR<GetSubjectListRes>("/api/subjects", () => SubjectAPI.getList());

  useEffect(() => {
    setTitle("Subject");
  }, []);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };
  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteSubject = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await SubjectAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Subject is successfully deleted.",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to delete Subject.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const tableData = useMemo(() => {
    const tmpTableData = subjects || [];
    return paginateArr({ data: tmpTableData, pageNo: page });
  }, [page, subjects]);
  const totalLength = subjects?.length || 0;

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
            <TableCell>{rowData.subjectName}</TableCell>
            <TableCell>{rowData.subjectCode}</TableCell>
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
                    message: `Are you sure you want to delete ${rowData.subjectName}?`,
                    deletedId: rowData.id,
                  });
                }}
              />
            </TableCell>
          </TableRow>
        ))}
      </Table>

      <AddSubject
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />

      <UpdateSubject
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        subjectId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />

      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteSubject}
        onClose={() =>
          setDelConf({
            open: false,
          })
        }
      />
      {openOverlayLoading && <OverlayLoading />}
      <SnackbarMessage
        snackbar={snackbar}
        handleOnClose={() => setSnackbar({ open: false })}
      />
    </Box>
  );
}
