/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useHeader } from "@/contexts";
import { useRouter } from "next/navigation";
import { IFormInput, timetableSchema } from "../utils/TimetableSchema";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { ErrorMessageType, SnackbarDataType } from "@/types";
import { useTimetableOptions } from "../utils/useTimetableOptions";
import {
  Box,
  Stack,
  TableCell,
  TableRow,
  Typography,
  Paper,
  Autocomplete,
  TextField,
} from "@mui/material";
import {
  CancelButton,
  ErrorMessage,
  FormAutocomplete,
  OverlayLoading,
  SaveButton,
  SnackbarMessage,
} from "@/components";
import FormDialog from "@/components/form/layout/FormDialog";
import Table from "@/components/core/table/Table";
import { TimetableAPI } from "@/services/timetable/timetable.apis";
import { TeachingTimePeriod } from "@/types/teaching-time-period";
import { SubmitHandler } from "react-hook-form";
import {
  daysOfWeek,
  formatTimeOnly,
  getWeeklySessionsBySubject,
  getWeeklySessionsByTeacher,
} from "../utils/utils";

const CreateTimetablePage = () => {
  const router = useRouter();
  const { setTitle } = useHeader();
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });

  const { control, handleSubmit, watch, setValue } = useForm<IFormInput>({
    resolver: yupResolver(timetableSchema),
    defaultValues: {
      timetablePeriod: [],
    },
  });

  useEffect(() => {
    setTitle("Timetable");
  }, []);

  const [teachingTimePeriods, setTeachingTimePeriods] = useState<
    TeachingTimePeriod[]
  >([]);
  const [noTeachingPeriodsMessage, setNoTeachingPeriodsMessage] =
    useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"empty" | "existing">("empty");
  const [selectedCell, setSelectedCell] = useState<{
    dayOfWeek: string;
    teachingTimePeriod: TeachingTimePeriod;
  } | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<{
    value: number;
    label: string;
  } | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<{
    value: number;
    label: string;
  } | null>(null);
  const [timetableData, setTimetableData] = useState<any[]>([]);

  const academicYearType = watch("academicYear");
  const classType = watch("classSection");

  useEffect(() => {
    setTimetableData([]);
    setValue("timetablePeriod", []);
  }, [academicYearType, classType]); // eslint-disable-line react-hooks/exhaustive-deps

  const {
    academicYearsOptions,
    classOptions,
    teacherOptions,
    subjectsOptions,
    classData,
  } = useTimetableOptions();

  // Fetch teaching time periods when academic year and class are selected
  useEffect(() => {
    if (academicYearType?.value && classType?.value && classData) {
      const fetchTeachingTimePeriods = async () => {
        try {
          // Extract gradeId from class - assuming class has grade information
          const selectedClass = classData.find((c) => c.id === classType.value);
          const gradeId = selectedClass?.gradeId || 1;
          const response =
            await TimetableAPI.getTeachingTimePeriodByAcademicYear_Grade(
              academicYearType.value,
              gradeId,
            );

          // Check if teachingTimePeriods exists and is an array
          if (
            response?.teachingTimePeriods &&
            Array.isArray(response.teachingTimePeriods)
          ) {
            const sortedPeriods = response.teachingTimePeriods.sort(
              (a, b) => a.periodNo - b.periodNo,
            );
            setTeachingTimePeriods(sortedPeriods);
            setNoTeachingPeriodsMessage(""); // Clear message when periods found
          } else {
            setTeachingTimePeriods([]);
            setNoTeachingPeriodsMessage(
              "No teaching time periods found for this grade and academic year",
            );
          }
        } catch (error) {
          console.error("Error fetching teaching time periods:", error);
          setTeachingTimePeriods([]); // Set empty array on error
        }
      };
      fetchTeachingTimePeriods();
    }
  }, [academicYearType, classType, classData]);

  const handleCellClick = (dayOfWeek: string, period: TeachingTimePeriod) => {
    if (period.isBreak) {
      return; // Don't open modal for break periods
    }

    // Check if this cell already has data
    const existingEntry = timetableData.find(
      (item) =>
        item.dayOfWeek === dayOfWeek &&
        item.teachingTimePeriod.value === period.id,
    );

    setSelectedCell({ dayOfWeek, teachingTimePeriod: period });

    // Pre-select existing subject and teacher if they exist
    if (existingEntry) {
      setSelectedSubject(existingEntry.subject);
      setSelectedTeacher(existingEntry.employee);
      setModalType("existing");
    } else {
      setSelectedSubject(null);
      setSelectedTeacher(null);
      setModalType("empty");
    }

    setIsModalOpen(true);
  };

  const handleModalSave = () => {
    if (selectedCell && selectedSubject && selectedTeacher) {
      // Check if this cell already has data
      const existingEntryIndex = timetableData.findIndex(
        (item) =>
          item.dayOfWeek === selectedCell.dayOfWeek &&
          item.teachingTimePeriod.value === selectedCell.teachingTimePeriod.id,
      );

      // Create the new/updated entry (single logic)
      const newEntry = {
        employee: selectedTeacher,
        subject: selectedSubject,
        dayOfWeek: selectedCell.dayOfWeek,
        teachingTimePeriod: {
          value: selectedCell.teachingTimePeriod.id,
          label: `${formatTimeOnly(selectedCell.teachingTimePeriod.startTime)} - ${formatTimeOnly(selectedCell.teachingTimePeriod.endTime)}`,
        },
      };

      // Update or add entry based on whether it exists
      let updatedTimetableData: any[];
      if (existingEntryIndex !== -1) {
        // Update existing entry
        updatedTimetableData = [...timetableData];
        updatedTimetableData[existingEntryIndex] = newEntry;
      } else {
        // Add new entry
        updatedTimetableData = [...timetableData, newEntry];
      }

      setTimetableData(updatedTimetableData);
      setValue("timetablePeriod", updatedTimetableData);

      setIsModalOpen(false);
      setSelectedCell(null);
      setSelectedSubject(null);
      setSelectedTeacher(null);
    }
  };

  const handleModalFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleModalSave();
  };

  const getCellContent = (dayOfWeek: string, period: TeachingTimePeriod) => {
    // Check if this is a break period using the isBreak field
    if (period.isBreak) {
      return "Break";
    }

    const entry = timetableData.find(
      (item) =>
        item.dayOfWeek === dayOfWeek &&
        item.teachingTimePeriod.value === period.id,
    );

    if (entry) {
      return `${entry.subject.label}\n${entry.employee.label}`;
    }

    return "Empty";
  };

  const isFormValid = academicYearType && classType;

  const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
    if (!formData.timetablePeriod || formData.timetablePeriod.length === 0) {
      setErrMsg({
        open: true,
        error: "Please add at least one timetable period",
        title: "Validation Error",
      });
      return;
    }

    const submitData = {
      academicYearId: formData.academicYear.value,
      classSectionId: formData.classSection.value,
      timetablePeriods: formData.timetablePeriod.map((period) => ({
        employeeId: period.employee.value,
        subjectId: period.subject.value,
        dayOfWeek: period.dayOfWeek,
        teachingTimePeriodId: period.teachingTimePeriod.value,
      })),
    };

    try {
      setOpenOverlayLoading(true);
      await TimetableAPI.create(submitData);
      setSnackbar({
        open: true,
        text: "Timetable created successfully!",
        type: "success",
      });
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch (error: any) {
      setErrMsg({
        open: true,
        error: error.response?.data?.message || "Failed to create timetable",
        title: "Error",
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Typography variant="h2" sx={{ mb: 2, fontSize: 18, fontWeight: "bold" }}>
        Create timetable information
      </Typography>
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
            name="classSection"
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
      </Box>

      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        {/* Timetable Table */}
        {academicYearType && classType && !noTeachingPeriodsMessage ? (
          teachingTimePeriods.length > 0 && (
            <Paper sx={{ p: 2, width: "70%" }}>
              <Table
                headerData={[
                  { text: "Days and Time", sx: { minWidth: 120 } },
                  ...teachingTimePeriods.map((period) => ({
                    text:
                      period.startTime && period.endTime
                        ? `${formatTimeOnly(period.startTime)} - ${formatTimeOnly(period.endTime)}`
                        : "there is no time yet",
                    sx: { minWidth: 150 },
                  })),
                ]}
                visiblePagination={false}
                totalLength={
                  teachingTimePeriods.length > 0
                    ? teachingTimePeriods.length * daysOfWeek.length
                    : 1
                }
              >
                {daysOfWeek.map((day) => (
                  <TableRow key={day}>
                    <TableCell
                      sx={{
                        fontWeight: "bold",
                        bgcolor: "#f5f5f5",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      {day}
                    </TableCell>
                    {teachingTimePeriods.map((period) => {
                      const content = getCellContent(day, period);
                      const isBreakTime = content === "Break";
                      const isEmpty = content === "Empty";

                      return (
                        <TableCell
                          key={period.id}
                          sx={{
                            cursor: isBreakTime
                              ? "default"
                              : isEmpty
                                ? "pointer"
                                : "default",
                            borderRadius: "4px",
                            bgcolor: isBreakTime
                              ? "#fff3e0"
                              : isEmpty
                                ? "#f9f9f9"
                                : "#e8f5e8",
                            textAlign: "center",
                            whiteSpace: "pre-line",
                            fontSize: "0.875rem",
                            height: 60,
                            border: isBreakTime
                              ? "1px solid #ffcc80"
                              : isEmpty
                                ? "1px solid #e0e0e0"
                                : "1px solid #4caf50",
                            "&:hover": isBreakTime
                              ? {}
                              : isEmpty
                                ? { bgcolor: "#e3f2fd" }
                                : {},
                          }}
                          onClick={() =>
                            !isBreakTime && handleCellClick(day, period)
                          }
                        >
                          {content}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </Table>
            </Paper>
          )
        ) : (
          <Paper sx={{ p: 2, width: "70%" }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                border: "1px solid #e0e0e0",
                borderRadius: "4px",
              }}
            >
              {noTeachingPeriodsMessage ||
                "No Data Yet! Please select Academic Year and Class"}
            </Box>
          </Paper>
        )}

        {/* Weekly Review */}
        <Paper sx={{ p: 2, width: "30%" }}>
          <Table
            headerData={[
              {
                text: "Weekly Review",
                sx: { width: "100%", textAlign: "center" },
                colSpan: 2,
              },
            ]}
            visiblePagination={false}
            totalLength={Math.max(
              4,
              Math.max(
                Object.keys(getWeeklySessionsBySubject(timetableData)).length,
                Object.keys(getWeeklySessionsByTeacher(timetableData)).length,
              ),
            )}
          >
            {/* Sub-header Row */}
            <TableRow>
              <TableCell
                sx={{
                  border: "1px solid #e0e0e0",
                  bgcolor: "white",
                  textAlign: "center",
                }}
              >
                Weekly sessions (by subject)
              </TableCell>
              <TableCell
                sx={{
                  border: "1px solid #e0e0e0",
                  bgcolor: "white",
                  textAlign: "center",
                }}
              >
                Weekly sessions (by teacher)
              </TableCell>
            </TableRow>
            {Array.from({
              length: Math.max(
                4,
                Math.max(
                  Object.keys(getWeeklySessionsBySubject(timetableData)).length,
                  Object.keys(getWeeklySessionsByTeacher(timetableData)).length,
                ),
              ),
            }).map((_, index) => {
              const subjectEntries = Object.entries(
                getWeeklySessionsBySubject(timetableData),
              );
              const teacherEntries = Object.entries(
                getWeeklySessionsByTeacher(timetableData),
              );

              return (
                <TableRow key={index}>
                  <TableCell
                    sx={{
                      border: "1px solid #e0e0e0",
                      bgcolor: "white",
                      verticalAlign: "top",
                    }}
                  >
                    {subjectEntries[index] ? (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          py: 0.5,
                        }}
                      >
                        <Typography variant="body2">
                          {subjectEntries[index][0]}
                        </Typography>
                        <Box
                          sx={{
                            border: "1px solid #4caf50",
                            color: "black",
                            borderRadius: "50%",
                            width: 24,
                            height: 24,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.75rem",
                          }}
                        >
                          {subjectEntries[index][1]}
                        </Box>
                      </Box>
                    ) : (
                      <Box sx={{ height: 40, bgcolor: "white" }} />
                    )}
                  </TableCell>
                  <TableCell
                    sx={{
                      border: "1px solid #e0e0e0",
                      bgcolor: "white",
                      verticalAlign: "top",
                    }}
                  >
                    {teacherEntries[index] ? (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          py: 0.5,
                        }}
                      >
                        <Typography variant="body2">
                          {teacherEntries[index][0]}
                        </Typography>
                        <Box
                          sx={{
                            border: "1px solid #4caf50",
                            color: "black",
                            borderRadius: "50%",
                            width: 24,
                            height: 24,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.75rem",
                          }}
                        >
                          {teacherEntries[index][1]}
                        </Box>
                      </Box>
                    ) : (
                      <Box sx={{ height: 40, bgcolor: "white" }} />
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </Table>
        </Paper>
      </Box>

      {/* Action Buttons */}
      <Stack direction="row" spacing={2} justifyContent="flex-start">
        <SaveButton
          type="submit"
          variant="contained"
          disabled={!isFormValid || timetableData.length === 0}
        >
          Save
        </SaveButton>
        <CancelButton onClick={() => router.back()} />
      </Stack>

      {/* Modal for adding subject and teacher */}
      <FormDialog
        formType={modalType === "empty" ? "create" : "update"}
        open={isModalOpen}
        title={`${selectedCell?.dayOfWeek} ${selectedCell ? formatTimeOnly(selectedCell.teachingTimePeriod.startTime) + " - " + formatTimeOnly(selectedCell.teachingTimePeriod.endTime) : ""}`}
        subTitle={
          modalType === "empty"
            ? "Add timetable information"
            : "Update timetable information"
        }
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalFormSubmit}
        saveButtonText={modalType === "empty" ? "Save" : "Update"}
      >
        <Stack spacing={3} sx={{ px: 7.5 }}>
          <Box>
            <Typography variant="h6">Subject</Typography>
            <Autocomplete
              value={selectedSubject}
              onChange={(_event: React.SyntheticEvent, newValue: any) =>
                setSelectedSubject(newValue)
              }
              options={subjectsOptions}
              getOptionLabel={(option: any) => option.label}
              isOptionEqualToValue={(option: any, value: any) =>
                option.value === value?.value
              }
              renderInput={(params) => (
                <TextField {...params} placeholder="please choose subject" />
              )}
            />
          </Box>

          <Box>
            <Typography variant="h6">Teacher</Typography>
            <Autocomplete
              value={selectedTeacher}
              onChange={(_event: React.SyntheticEvent, newValue: any) =>
                setSelectedTeacher(newValue)
              }
              options={teacherOptions}
              getOptionLabel={(option: any) => option.label}
              isOptionEqualToValue={(option: any, value: any) =>
                option.value === value?.value
              }
              renderInput={(params) => (
                <TextField {...params} placeholder="please choose a teacher" />
              )}
            />
          </Box>
        </Stack>
      </FormDialog>

      {openOverlayLoading && <OverlayLoading />}
      <ErrorMessage
        open={errMsg.open}
        error={errMsg.error}
        title={errMsg.title}
        onClose={() => setErrMsg({ open: false })}
      />
      <SnackbarMessage
        snackbar={snackbar}
        handleOnClose={() => setSnackbar({ open: false })}
      />
    </Box>
  );
};

export default CreateTimetablePage;
