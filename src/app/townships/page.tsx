"use client";

import {
  AddButton,
  EditButton,
  RemoveButton,
  DeleteConfirmation,
  OverlayLoading,
  SnackbarMessage,
  Table,
  TableHeaderDataType,
} from "@/components";
import { Box, TableCell, TableRow } from "@mui/material";
import { useEffect, useState, useMemo } from "react";
import { useHeader } from "@/contexts";
import AddTownship from "./components/AddTownship";
import UpdateTownship from "./components/UpdateTownship";
import useSWR from "swr";
import { CityAPI, TownshipAPI, GetTownshipListRes } from "@/services";
import { paginateArr, getTableRowNo } from "@/utils";
import {
  City,
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "City" },
  { text: "Township" },
  { text: "Action", style: { textAlign: "center" } },
];

export default function TownshipListPage() {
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
    data: townships,
    isLoading,
    mutate,
    error,
  } = useSWR<GetTownshipListRes>("/api/townships", () => TownshipAPI.getList());

  useEffect(() => {
    setTitle("Township");
  }, []);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };
  const handleOnUpdateSuccess = async () => {
    await mutate();
  };

  const deleteTownship = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await TownshipAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Township is successfully deleted",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to delete City",
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const tableData = useMemo(() => {
    const tmpTableData = townships || [];
    return paginateArr({
      data: tmpTableData,
      pageNo: page,
    });
  }, [page, townships]);
  const totalLength = townships?.length || 0;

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
            <TableCell>{rowData.city?.name}</TableCell>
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
                    message: `Are you sure you want to delete ${rowData.name}?`,
                    deletedId: rowData.id,
                  });
                }}
              />
            </TableCell>
          </TableRow>
        ))}
      </Table>
      <AddTownship
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />
      <UpdateTownship
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        townshipId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />
      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteTownship}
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
