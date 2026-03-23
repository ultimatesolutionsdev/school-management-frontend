/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useHeader } from "@/contexts";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { ErrorMessageType, SnackbarDataType } from "@/types";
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
  FormReadOnlyInput,
  OverlayLoading,
  SnackbarMessage,
  UpdateButton,
} from "@/components";
import FormDialog from "@/components/form/layout/FormDialog";
import Table from "@/components/core/table/Table";
import { TimetableAPI } from "@/services/timetable/timetable.apis";
import { ClassSectionAPI } from "@/services/class-sections/class-section.api";
import { TeachingTimePeriod } from "@/types/teaching-time-period";
import { SubmitHandler } from "react-hook-form";
import { IFormInput, timetableSchema } from "../../utils/TimetableSchema";
import { useTimetableOptions } from "../../utils/useTimetableOptions";
import {
  daysOfWeek,
  formatTimeOnly,
  getWeeklySessionsBySubject,
  getWeeklySessionsByTeacher,
} from "../../utils/utils";

const EditTimetablePage = () => {
  const params = useParams();
  const router = useRouter();
  const { setTitle } = useHeader();
  const [loading, setLoading] = useState(false);

  const { reset, handleSubmit, setValue } = useForm<IFormInput>({
    resolver: yupResolver(timetableSchema),
    defaultValues: {
      timetablePeriod: [],
    },
  });

  useEffect(() => {
    setTitle("Timetable");
    const fetchTimetable = async () => {
      if (!params?.id) return;
      setLoading(true);
      try {
        const data = await TimetableAPI.getById(Number(params.id));
        console.log(data);
        setTimetableInfo(data);

        // Populate form with existing data
        reset({
          academicYear: {
            value: data.academicYear.id,
            label: data.academicYear.name,
          },
          classSection: {
            value: data.classSection.id,
            label: `${data.classSection.className} - ${data.classSection.room?.name || "N/A"} - ${data.classSection.grade?.name || "N/A"}`,
          },
          timetablePeriod:
            data.timetablePeriods?.map((period: any) => ({
              employee: {
                value: period.employee.id,
                label: period.employee.name,
              },
              subject: {
                value: period.subject.id,
                label: period.subject.subjectName,
              },
              dayOfWeek: period.dayOfWeek,
              teachingTimePeriod: {
                value: period.teachingTimePeriod.id,
                label: `${formatTimeOnly(period.teachingTimePeriod.startTime)} - ${formatTimeOnly(period.teachingTimePeriod.endTime)}`,
              },
            })) || [],
        });

        // Set timetable data for display
        setTimetableData(
          data.timetablePeriods?.map((period: any) => ({
            employee: {
              value: period.employee.id,
              label: period.employee.name,
            },
            subject: {
              value: period.subject.id,
              label: period.subject.subjectName,
            },
            dayOfWeek: period.dayOfWeek,
            teachingTimePeriod: {
              value: period.teachingTimePeriod.id,
              label: `${formatTimeOnly(period.teachingTimePeriod.startTime)} - ${formatTimeOnly(period.teachingTimePeriod.endTime)}`,
            },
          })) || [],
        );
      } catch (e) {
        setErrMsg({
          open: true,
          title: "Failed to fetch timetable data.",
          error: e,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, [params.id, setTitle, reset]);

  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
  const [timetableInfo, setTimetableInfo] = useState<any>(null);
  const [classSectionInfo, setClassSectionInfo] = useState<any>(null);
  const [teachingTimePeriods, setTeachingTimePeriods] = useState<
    TeachingTimePeriod[]
  >([]);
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

  const { teacherOptions, subjectsOptions, classData } = useTimetableOptions();

  // Fetch complete class section data when classSectionId is available
  useEffect(() => {
    const fetchClassSection = async () => {
      if (timetableInfo?.classSectionId) {
        try {
          const classSectionData = await ClassSectionAPI.getById(
            timetableInfo.classSectionId,
          );
          setClassSectionInfo(classSectionData);
        } catch (error) {
          console.error("Error fetching class section data:", error);
        }
      }
    };
    fetchClassSection();
  }, [timetableInfo?.classSectionId]);

  // Fetch teaching time periods when timetable data is loaded
  useEffect(() => {
    if (timetableInfo && classData) {
      const fetchTeachingTimePeriods = async () => {
        try {
          // Use the gradeId from the loaded timetable data
          const gradeId = timetableInfo.classSection?.gradeId || 1;
          const response =
            await TimetableAPI.getTeachingTimePeriodByAcademicYear_Grade(
              timetableInfo.academicYearId,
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
          } else {
            setTeachingTimePeriods([]);
          }
        } catch (error) {
          console.error("Error fetching teaching time periods:", error);
          setTeachingTimePeriods([]); // Set empty array on error
        }
      };
      fetchTeachingTimePeriods();
    }
  }, [timetableInfo, classData]);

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
      console.log("No existing entry, setting modalType to 'empty'");
      setSelectedSubject(null);
      setSelectedTeacher(null);
      setModalType("empty");
    }

    setIsModalOpen(true);
  };

  const handleModalUpdate = () => {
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
    handleModalUpdate();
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

  const isFormValid = timetableInfo;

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
      academicYearId: timetableInfo.academicYearId,
      classSectionId: timetableInfo.classSectionId,
      timetablePeriods: formData.timetablePeriod.map((period) => ({
        employeeId: period.employee.value,
        subjectId: period.subject.value,
        dayOfWeek: period.dayOfWeek,
        teachingTimePeriodId: period.teachingTimePeriod.value,
      })),
    };

    try {
      setOpenOverlayLoading(true);
      await TimetableAPI.update(Number(params.id), submitData);
      setSnackbar({
        open: true,
        text: "Timetable updated successfully!",
        type: "success",
      });
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch (error: any) {
      setErrMsg({
        open: true,
        error: error.response?.data?.message || "Failed to update timetable",
        title: "Error",
      });
    } finally {
      setOpenOverlayLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Typography variant="h3" sx={{ mb: 2, fontSize: 18, fontWeight: "bold" }}>
        Update timetable information
      </Typography>
      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "column", width: "270px" }}>
          <FormReadOnlyInput
            label="AcademicYear"
            value={timetableInfo?.academicYear?.name || ""}
          />
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", width: "250px" }}>
          <FormReadOnlyInput
            label="Class"
            value={
              classSectionInfo
                ? (() => {
                    const className = classSectionInfo.className || "";
                    const roomDisplay =
                      classSectionInfo.room?.name ||
                      classSectionInfo.roomName ||
                      "N/A";
                    const gradeDisplay =
                      classSectionInfo.grade?.name ||
                      classSectionInfo.gradeName ||
                      "N/A";
                    return `${className} - ${roomDisplay} - ${gradeDisplay}`;
                  })()
                : timetableInfo?.className || ""
            }
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        {/* Timetable Table */}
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
        <UpdateButton
          type="submit"
          variant="contained"
          disabled={!isFormValid || timetableData.length === 0}
        >
          Update
        </UpdateButton>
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

      {openOverlayLoading && loading && <OverlayLoading />}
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

export default EditTimetablePage;
