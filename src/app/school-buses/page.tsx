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
import AddSchoolBus from "./components/AddSchoolBus";
import UpdateSchoolBus from "./components/UpdateSchoolBus";
import { useEffect, useMemo, useState } from "react";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { SchoolBusesAPI, GetSchoolBusListRes } from "@/services";
import { Driver } from "@/types";
import { getTableRowNo, paginateArr } from "@/utils";
import {
  DeleteConfirmationType,
  SnackbarDataType,
  ErrorMessageType,
} from "@/types";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Car No." },
  { text: "Car Type" },
  { text: "Driver" },
  { text: "Action", style: { textAlign: "center" } },
];

export default function SchoolBusListPage() {
  const [openAddForm, setOpenAddForm] = useState(false);
  const [openUpdateForm, setOpenUpdateForm] = useState(false);
  const { setTitle } = useHeader();
  const [page, setPage] = useState(1);
  const [updatedRowId, setUpdatedRowId] = useState<number | null>(null);
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [delConf, setDelConf] = useState<DeleteConfirmationType>({
    open: false,
  });

  const {
    data: schoolBuses,
    isLoading,
    mutate,
  } = useSWR<GetSchoolBusListRes>("/api/school-buses", () => SchoolBusesAPI.getList());

  const { data: drivers } = useSWR<Driver[]>("/api/drivers", () => SchoolBusesAPI.getDriverList());

  useEffect(() => {
    setTitle("Ferry");
  }, [setTitle]);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };

  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteSchoolBus = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await SchoolBusesAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Ferry is successfully deleted.",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to delete Ferry.",
        error
      })
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const tableData = useMemo(() => {
    const tmpTableData = schoolBuses || [];
    return paginateArr({
      data: tmpTableData,
      pageNo: page,
    });
  }, [page, schoolBuses]);

  const totalLength = schoolBuses?.length || 0;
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
            <TableCell>{rowData.carNo}</TableCell>
            <TableCell>{rowData.carType}</TableCell>
            <TableCell>{rowData.driver?.name}</TableCell>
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
                    message: `Are you sure want to delete Car No.${rowData.carNo}?`,
                    deletedId: rowData.id,
                  });
                }}
              />
            </TableCell>
          </TableRow>
        ))}
      </Table>


      <AddSchoolBus
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />

      <UpdateSchoolBus
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        schoolBusId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />

      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteSchoolBus}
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