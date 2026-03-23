"use client"

import { DeleteConfirmation, Table, OverlayLoading, SnackbarMessage, RemoveButton, EditButton, AddButton, TableHeaderDataType, ErrorMessage } from "@/components"
import { useHeader } from "@/contexts";
import { AcademicYearAPI, GetAcademicYearListRes } from "@/services";
import { GetTeachingTimeListRes, TeachingTimeAPI } from "@/services/teaching-time";
import { DeleteConfirmationType, ErrorMessageType, SnackbarDataType } from "@/types";
import { TeachingTimeGrade, TeachingTimePeriod } from "@/types/teaching-time";
import { getTableRowNo, paginateArr } from "@/utils/pagination";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";

const TableHeaderData: TableHeaderDataType[] = [
    { text: "No", style: { textAlign: "right" }, width: 50 },
    { text: "Academic Year" },
    { text: "Grade" },
    { text: "Teaching Time Period" },
    { text: "Action", style: { textAlign: "center" } }
];

export default function TeachingTimeListPage() {
    const router = useRouter();
    const { setTitle } = useHeader();
    const [page, setPage] = useState(1);
    const [filterOption, setFilterOption] = useState("All");
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [delConf, setDelConf] = useState<DeleteConfirmationType>({
        open: false,
    });

    //fetch academic year list 
    const {
        data: academicYear,
    } = useSWR<GetAcademicYearListRes>("api/academic-year", () => AcademicYearAPI.getList());

    //fetch teaching time list
    const {
        data: teachingTime,
        isLoading,
        mutate
    } = useSWR<GetTeachingTimeListRes>("api/teaching-time", () => TeachingTimeAPI.getList());

    useEffect(() => {
        setTitle("Teaching Time");
    }, []);

    const deleteTeachingTime = async (id?: number) => {
        try {
            setDelConf({ open: false });
            if (!id) return;
            setOpenOverlayLoading(true);
            const res = await TeachingTimeAPI.delete(id);
            await mutate();
            setSnackbar({
                open: true,
                text: res?.message || "Teaching time is successfully deleted.",
                type: "success",
            });
        } catch (error:any) {
            
             // Handle 409 Conflict error specifically
            if (error?.response?.status === 409) {
                const errorMessage = error.response.data?.message || 'Cannot modify teaching time because it is being used by existing timetables.';
                setErrMsg({ 
                    open: true, 
                    title: "Cannot Delete Teaching Time",
                    error: errorMessage 
                });
            } else {
               setErrMsg({
                open: true,
                title: "Fail to delete teaching time.",
                error,
            });
            }
            
        } finally {
            setOpenOverlayLoading(false);
        }
    }

    const filteredData = useMemo(() => {
        const tmpTableData = teachingTime || [];
        if (filterOption === "All") return tmpTableData;
        return tmpTableData.filter((item) => item.academicYearId === Number(filterOption));
    }, [teachingTime, filterOption]);

    const tableData = useMemo(() => {
        return paginateArr({ data: filteredData, pageNo: page });
    }, [filteredData, page]);

    const totalLength = useMemo(() => {
        return filteredData.length;
    }, [filteredData]);

    const formatTeachingTimePeriods = (teachingTimePeriods: TeachingTimePeriod[]) => {
        return teachingTimePeriods.map((period, periodIndex) => {
            const startTime = period.startTime || "";
            const endTime = period.endTime || "";
            const duration = period.duration || 0;
            const isBreak = period.isBreak || false;
            const sequenceName = period.name || `Period ${periodIndex + 1}`;

            const formatTime = (time: string) => {
                if (!time) return "";
                const [hours, minutes] = time.split(':');
                let hour = parseInt(hours);
                const ampm = hour >= 12 ? 'PM' : 'AM';
                hour = hour % 12 || 12;
                return `${hour}:${minutes}${ampm}`;
            };

            const formattedStartTime = formatTime(startTime);
            const formattedEndTime = formatTime(endTime);

            return `${sequenceName} ${formattedStartTime}-${formattedEndTime}[${duration}Min]${isBreak ? ' (break)' : ''}`;
        });
    };

    const formatGrades = (teachingTimeGrades: TeachingTimeGrade[]) => {
        return teachingTimeGrades.map(g => g.grade?.name || `Grade ${g.gradeId}`).join(", ");
    };

    return (
        <Box>
            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                <FormControl sx={{ maxWidth: 300 }} size="small">
                    <Select
                        id="filter-select"
                        value={filterOption}
                        onChange={(e) => {
                            setFilterOption(e.target.value);
                            setPage(1);
                        }}
                        sx={{ minWidth: 120 }}
                    >
                        <MenuItem value="All">All Academic Years</MenuItem>
                        {academicYear?.map((year) => (
                            <MenuItem key={year.id} value={year.id}>
                                {year.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <AddButton onClick={() => router.push('/teaching-times/create')} />
            </Box>
            <Table
                headerData={TableHeaderData}
                totalLength={totalLength}
                openLoading={isLoading}
                onChangePage={(newPage) => setPage(newPage)}
                page={page}
            >
                {tableData.map((rowData: GetTeachingTimeListRes[number], index) => (
                    <TableRow key={rowData.id}>
                        <TableCell align="right" width={60}>
                            {getTableRowNo(page, index)}
                        </TableCell>
                        <TableCell>{rowData.academicYear?.name || `Academic Year ${rowData.academicYearId}`}</TableCell>
                        <TableCell>{formatGrades(rowData.teachingTimeGrades)}</TableCell>
                        <TableCell>
                            {formatTeachingTimePeriods(rowData.teachingTimePeriods).map((period, i) => (
                                <Box key={i} sx={{ display: 'block', mb: 0.5, whiteSpace: 'nowrap' }}>
                                    {period}
                                </Box>
                            ))}
                        </TableCell>
                        <TableCell align="center" width={150}>
                            <EditButton
                                onClick={() => {
                                    router.push(`/teaching-times/${rowData.id}/edit`);
                                }}
                            />
                            <RemoveButton
                                onClick={() => {
                                    setDelConf({
                                        open: true,
                                        message: `Are you sure want to delete this teaching time?`,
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
                onDelete={() => deleteTeachingTime(delConf.deletedId)}
                onClose={() => setDelConf({ open: false })}
            />
            {openOverlayLoading && <OverlayLoading />}
            <SnackbarMessage
                snackbar={snackbar}
                handleOnClose={() => setSnackbar({ open: false })}
            />
            <ErrorMessage
                open={errMsg.open}
                error={errMsg.error}
                title={errMsg.title}
                onClose={() => setErrMsg({ open: false })}
            />
        </Box>
    )
}