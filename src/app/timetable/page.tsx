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
  FormAutocomplete,
} from "@/components";
import { Box, TableCell, TableRow } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import {
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";
import { useHeader } from "@/contexts";
import { GetTimetableListRes, TimetableAPI } from "@/services/timetable";
import useSWR from "swr";
import { useTimetableOptions } from "./utils/useTimetableOptions";
import { useForm } from "react-hook-form";
import { getTableRowNo, paginateArr } from "@/utils";
import { useRouter } from "next/navigation";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "No.", style: { textAlign: "center", width: 100 } },
  { text: "Academic Year", style: { textAlign: "center", width: 400 } },
  { text: "Class" },
  { text: "Action", style: { textAlign: "center" } },
];

type OptionType = {
  label: string;
  value: number;
};

const TimetableListPage = () => {
  const router = useRouter();
  const { setTitle } = useHeader();
  const [page, setPage] = useState(1);
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
  const [delConf, setDelConf] = useState<DeleteConfirmationType>({
    open: false,
  });

  useEffect(() => {
    setTitle("Timetable");
  }, [setTitle]);

  const {
    data: timetables,
    isLoading,
    mutate,
  } = useSWR<GetTimetableListRes>("/api/timetables", () =>
    TimetableAPI.getList(),
  );

  const { academicYearsOptions, classOptions } = useTimetableOptions();

  const { control, watch } = useForm<{
    academicYear: OptionType | null;
    class: OptionType | null;
  }>({
    defaultValues: {
      academicYear: null,
      class: null,
    },
  });

  const selectedAcademicYear = watch("academicYear");
  const selectedClass = watch("class");

  const filteredData = useMemo(() => {
    const tmpTableData = timetables || [];

    let result = tmpTableData;

    if (selectedAcademicYear) {
      result = result.filter(
        (timetable) => timetable.academicYear.id === selectedAcademicYear.value,
      );
    }

    if (selectedClass) {
      result = result.filter(
        (timetable) => timetable.classSection.id === selectedClass.value,
      );
    }

    return result;
  }, [selectedAcademicYear, selectedClass, timetables]);

  const tableData = useMemo(() => {
    return paginateArr({
      data: filteredData,
      pageNo: page,
    });
  }, [filteredData, page]);

  const totalLength = useMemo(() => {
    return filteredData.length;
  }, [filteredData]);

  useEffect(() => {
    setPage(1);
  }, [filteredData]);

  const deleteTimetable = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await TimetableAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Timetable is successfully deleted",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to delete Timetable",
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "column", width: "270px" }}>
          <FormAutocomplete
            name="academicYear"
            control={control}
            label="AcademicYear"
            options={academicYearsOptions}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) =>
              option.value === value?.value
            }
            placeholder="please choose academic Year"
          />
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", width: "250px" }}>
          <FormAutocomplete
            name="class"
            control={control}
            label="Class"
            options={classOptions}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) =>
              option.value === value?.value
            }
            placeholder="please choose class"
          />
        </Box>
        <Box sx={{ mt: 2.2 }}>
          <AddButton onClick={() => router.push("/timetable/create")} />
        </Box>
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
            <TableCell align="center" width={100}>
              {getTableRowNo(page, index)}
            </TableCell>
            <TableCell align="center" width={400}>
              {rowData.academicYear.name}
            </TableCell>
            <TableCell>{rowData.classSection.className}</TableCell>
            <TableCell align="center" width={150}>
              <EditButton
                onClick={() => {
                  router.push(`/timetable/${rowData.id}/edit`);
                }}
              />
              <RemoveButton
                onClick={() => {
                  setDelConf({
                    open: true,
                    message: `Are you sure you want to delete ${rowData.classSection.className}?`,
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
        onDelete={deleteTimetable}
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
};

export default TimetableListPage;
