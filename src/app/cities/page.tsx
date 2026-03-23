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
import AddCityName from "./components/AddCityName";
import UpdateCityName from "./components/UpdateCityName";
import { useEffect, useState, useMemo } from "react";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { CityAPI, GetCityListRes } from "@/services";
import { paginateArr, getTableRowNo } from "@/utils";
import {
  City,
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "City Name" },
  { text: "Action", style: { textAlign: "center" } },
];

export default function CitiesListPage() {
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
    data: cities,
    isLoading,
    mutate,
    error,
  } = useSWR<GetCityListRes>("/api/cities", () => CityAPI.getList());

  useEffect(() => {
    setTitle("City");
  }, []);

  const handleOnCreateSuccess = async () => {
    await mutate();
  };

  const handleOnUpdateSuccess = async () => {
    await mutate();
  };
  const deleteCity = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await CityAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "City is successfully deleted",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to delete City",
        error,
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const tableData = useMemo(() => {
    const tmpTableData = cities || [];
    return paginateArr({ data: tmpTableData, pageNo: page });
  }, [page, cities]);
  const totalLength = cities?.length || 0;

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
                    message: `Are you sure you want to delete ${rowData.name}?`,
                    deletedId: rowData.id,
                  });
                }}
              />
            </TableCell>
          </TableRow>
        ))}
      </Table>
      <AddCityName
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />
      <UpdateCityName
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        cityId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />
      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteCity}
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
