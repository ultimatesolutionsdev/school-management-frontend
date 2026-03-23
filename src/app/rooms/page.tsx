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
import AddRoomNumber from "./components/AddRoomNumber";
import UpdateRoomNumber from "./components/UpdateRoomNumber";
import { useEffect, useState, useMemo } from "react";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { RoomAPI, GetRoomListRes } from "@/services";
import { paginateArr, getTableRowNo } from "@/utils";
import {
  Room,
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Room No." },
  { text: "Floor No." },
  { text: "Building No." },
  { text: "Action", style: { textAlign: "center" } },
];

export default function RoomListPage() {
  const [openAddForm, setOpenAddForm] = useState(false);
  const [openUpdateForm, setOpenUpdateForm] = useState(false);
  const { setTitle } = useHeader();
  const [page, setPage] = useState(1);
  const [updatedRowId, setUpdatedRowId] = useState<number | null>(null);
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({
    open: false,
  });
  const [delConf, setDelConf] = useState<DeleteConfirmationType>({
    open: false,
  });
  const {
    data: rooms,
    isLoading,
    mutate,
    error,
  } = useSWR<GetRoomListRes>("/api/rooms", () => RoomAPI.getList());
  useEffect(() => {
    setTitle("Room");
  }, []);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };

  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteRoom = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await RoomAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Room is successfully deleted",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Fail to delete Room ",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };
  const tableData = useMemo(() => {
    const tmpTableData = rooms || [];
    return paginateArr({ data: tmpTableData, pageNo: page });
  }, [page, rooms]);
  const totalLength = rooms?.length || 0;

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
            <TableCell>{rowData.floor}</TableCell>
            <TableCell>{rowData.building}</TableCell>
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
                    message: `Are you sure you want to delete ${rowData.name}?`,
                    deletedId: rowData.id,
                  });
                }}
              />
            </TableCell>
          </TableRow>
        ))}
      </Table>
      <AddRoomNumber
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />
      <UpdateRoomNumber
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        roomId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />
      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteRoom}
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
