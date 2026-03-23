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
import AddAcademicYear from "./components/AddAcademicYear";
import { useEffect, useMemo, useState } from "react";
import UpdateAcademicYear from "./components/UpdateAcademicYear";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { AcademicYearAPI, GetAcademicYearListRes } from "@/services";
import { formatDate, getTableRowNo, paginateArr } from "@/utils";
import {
  AcademicYear,
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Academic Year" },
  { text: "Start Date" },
  { text: "End Date" },
  { text: "Action", style: { textAlign: "center" } },
];

export default function AcademicYearListPage() {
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
    data: academicYears,
    isLoading,
    mutate,
    error,
  } = useSWR<GetAcademicYearListRes>("/api/academic-years", () =>
    AcademicYearAPI.getList(),
  );

  useEffect(() => {
    setTitle("Academic Year");
  }, []);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };

  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteAcademicYear = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await AcademicYearAPI.delete(delConf.deletedId);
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
        title: "Fail to delete Academic Year.",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const tableData = useMemo(() => {
    const tmpTableData = academicYears || [];
    return paginateArr({ data: tmpTableData, pageNo: page });
  }, [page, academicYears]);

  const totalLength = academicYears?.length || 0;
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
            <TableCell>{formatDate({ date: rowData.startDate })}</TableCell>
            <TableCell>{formatDate({ date: rowData.endDate })}</TableCell>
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
      <AddAcademicYear
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />
      <UpdateAcademicYear
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        academicYearId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />
      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteAcademicYear}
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
