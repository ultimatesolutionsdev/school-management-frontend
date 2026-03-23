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
import { useHeader } from "@/contexts";
import {
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ClassSectionAPI,
  GetClassSectionListRes,
} from "@/services/class-sections";
import useSWR from "swr";
import { paginateArr } from "@/utils";
import AddClassSection from "./components/AddClassSection";
import UpdateClassSection from "./components/UpdateClassSection";
import { useClassSectionOptions } from "./hooks/useClassSectionOptions";

const TableHeaderData: TableHeaderDataType[] = [
  { text: "Academic Year" },
  { text: "Grade" },
  { text: "Room" },
  { text: "Class Name" },
  { text: "Capacity" },
  { text: "Teacher" },
  { text: "Action", style: { textAlign: "center" } },
];

const ClassSectionsListPage = () => {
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

  useEffect(() => {
    setTitle("Class");
  }, [setTitle]);

  const {
    data: classSections,
    isLoading,
    mutate,
  } = useSWR<GetClassSectionListRes>("/api/class-sections", () =>
    ClassSectionAPI.getList(),
  );

  const { academicYearsOptions, gradeOptions } = useClassSectionOptions();

  const { control, watch } = useForm<{
    academicYear: { value: number; label: string } | null;
    grade: { value: number; label: string } | null;
  }>({
    defaultValues: {
      academicYear: null,
      grade: null,
    },
  });

  const selectedAcademicYear = watch("academicYear");
  const selectedGrade = watch("grade");

  // Single filtered data calculation
  const filteredData = useMemo(() => {
    const tmpTableData = classSections || [];
    let result = tmpTableData;

    if (selectedAcademicYear) {
      result = result.filter(
        (item) => item.academicYear.id === selectedAcademicYear.value,
      );
    }

    if (selectedGrade) {
      result = result.filter((item) => item.grade.id === selectedGrade.value);
    }

    return result;
  }, [classSections, selectedAcademicYear, selectedGrade]);

  const tableData = useMemo(() => {
    return paginateArr({
      data: filteredData,
      pageNo: page,
    });
  }, [filteredData, page]);

  const totalLength = useMemo(() => {
    return filteredData.length;
  }, [filteredData]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [filteredData]);

  const deleteClassSection = async () => {
    try {
      setDelConf({ open: false });
      if (delConf.deletedId) {
        setOpenOverlayLoading(true);
        const res = await ClassSectionAPI.delete(delConf.deletedId);
        await mutate();
        setSnackbar({
          open: true,
          text: res.message || "Class Section is successfully deleted",
          type: "success",
        });
      }
    } catch (error) {
      setErrMsg({
        open: true,
        title: "Failed to delete Class Section",
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  const handleOnCreateSuccess = async () => {
    await mutate();
  };

  const handleOnUpdateSuccess = async () => {
    await mutate();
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
            name="grade"
            control={control}
            label="Grade"
            options={gradeOptions}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) =>
              option.value === value?.value
            }
            placeholder="please choose grade"
          />
        </Box>
        <Box sx={{ mt: 2.2 }}>
          <AddButton onClick={() => setOpenAddForm(true)} />
        </Box>
      </Box>
      <Table
        headerData={TableHeaderData}
        totalLength={totalLength}
        openLoading={isLoading}
        onChangePage={(newPage) => setPage(newPage)}
        page={page}
      >
        {tableData.map((rowData) => (
          <TableRow key={rowData.id}>
            <TableCell>{rowData.academicYear.name}</TableCell>
            <TableCell>{rowData.grade.name}</TableCell>
            <TableCell>{rowData.room.name}</TableCell>
            <TableCell>{rowData.className}</TableCell>
            <TableCell>{rowData.capacity}</TableCell>
            <TableCell>{rowData.teacher.name}</TableCell>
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
                    message: `Are you sure you want to delete ${rowData.className}?`,
                    deletedId: rowData.id,
                  });
                }}
              />
            </TableCell>
          </TableRow>
        ))}
      </Table>
      <AddClassSection
        open={openAddForm}
        onClose={() => setOpenAddForm(false)}
        onCreateSuccess={handleOnCreateSuccess}
      />
      <UpdateClassSection
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        classSectionId={updatedRowId}
        onUpdateSuccess={handleOnUpdateSuccess}
      />
      <DeleteConfirmation
        open={delConf.open}
        message={delConf.message}
        onDelete={deleteClassSection}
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

export default ClassSectionsListPage;
