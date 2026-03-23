"use client";
import {
  AddButton,
  EditButton,
  DeleteConfirmation,
  OverlayLoading,
  RemoveButton,
  SnackbarMessage,
  Table,
  TableHeaderDataType,
} from "@/components";
import { Box, TableCell, TableRow } from "@mui/material";
import AddSubject from "./components/AddTeachingSubject";
import { useEffect, useState, useMemo } from "react";
import UpdateSubject from "./components/UpdateTeachingSubject";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { TeachingSubjectAPI, GetTeachingSubjectListRes } from "@/services";
import { getTableRowNo, paginateArr } from "@/utils";
import {
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";

type EnhancedTeachingPlanSubject = NonNullable<
  GetTeachingSubjectListRes[0]
>["teachingPlanSubjects"][0];

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Academic Year" },
  { text: "Grade" },
  { text: "Subject" },
  { text: "Action", style: { textAlign: "center" } },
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
    data: teachingSubjects,
    isLoading,
    mutate,
    error,
  } = useSWR<GetTeachingSubjectListRes>("/api/teaching-subjects", () =>
    TeachingSubjectAPI.getList(),
  );

  useEffect(() => {
    setTitle("Teaching Subject");
  }, []);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };

  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteTeachingSubject = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await TeachingSubjectAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Teaching subject is successfully deleted.",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to delete teaching subject.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const tableData = useMemo(() => {
    const tmpTableData = teachingSubjects || [];
    return paginateArr({
      data: tmpTableData,
      pageNo: page,
    });
  }, [page, teachingSubjects]);
  const totalLength = teachingSubjects?.length || 0;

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
            <TableCell>{rowData.academicYear?.name}</TableCell>
            <TableCell>{rowData.grade?.name}</TableCell>
            <TableCell>
              {rowData.teachingPlanSubjects
                .map(
                  (tp: EnhancedTeachingPlanSubject) =>
                    tp.subject?.subjectName || `Subject ${tp.subjectId}`,
                )
                .join(", ")}
            </TableCell>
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
                    message: `Are you sure want to delete this teaching subject?`,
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
        teachingSubjectId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />
      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteTeachingSubject}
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
