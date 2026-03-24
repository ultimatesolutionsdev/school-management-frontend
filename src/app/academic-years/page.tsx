"use client";
import {
  AddButton,
  DeleteConfirmation,
  EditButton,
  ErrorMessage,
  Loading,
  OverlayLoading,
  RemoveButton,
  TablePagination,
} from "@/components";
import AddAcademicYear from "./components/AddAcademicYear";
import { useEffect, useMemo, useState } from "react";
import UpdateAcademicYear from "./components/UpdateAcademicYear";
import { useHeader } from "@/contexts";
import useSWR from "swr";
import { AcademicYearAPI, GetAcademicYearListRes } from "@/services";
import { formatDate, getTableRowNo, paginateArr } from "@/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DeleteConfirmationType,
  ErrorMessageType,
  SnackbarDataType,
} from "@/types";
import { toast } from "sonner";

const TableHeaderData = [
  { text: "No.", style: { textAlign: "right", width: 50 } },
  { text: "Academic Year" },
  { text: "Start Date" },
  { text: "End Date" },
  { text: "Action", className:"text-center" },
];

export default function AcademicYearListPage() {
  const [openAddForm, setOpenAddForm] = useState(false);
  const [openUpdateForm, setOpenUpdateForm] = useState(false);
  const { setTitle } = useHeader();
  const [page, setPage] = useState(1);
  const [updatedRowId, setUpdatedRowId] = useState<number | null>(null);
  const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
  const [openOverlayLoading, setOpenOverlayLoading] = useState(false);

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
        toast.success(res.message || "Academic year is successfully deleted.");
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
    <div>
      <AddButton onClick={() => setOpenAddForm(true)} />
      <Table>
        <TableHeader>
          <TableRow>
            {TableHeaderData.map((th, index) => (
              <TableHead key={index} className={th.className}>{th.text}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-10">
                <div className="flex justify-center items-center">
                  <Loading />
                </div>
              </TableCell>
            </TableRow>
          ) : totalLength == 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-10">
                <div className="flex justify-center items-center">
                  <span>There is no data.</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            tableData.map((rowData, index) => (
              <TableRow key={rowData.id}>
                <TableCell className="font-medium">
                  {getTableRowNo(page, index)}
                </TableCell>
                <TableCell>{rowData.name}</TableCell>
                <TableCell>{formatDate({ date: rowData.startDate })}</TableCell>
                <TableCell className="text-right">
                  {formatDate({ date: rowData.endDate })}
                </TableCell>
                <TableCell className="text-center">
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
            ))
          )}
        </TableBody>
      </Table>
      <TablePagination
        totalItems={totalLength}
        currentPage={page}
        onPageChange={(newPage) => setPage(newPage)}
      />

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
      <ErrorMessage
        title={errMsg.title}
        error={errMsg.error}
        onClose={() => setErrMsg({ open: false })}
      />
    </div>
  );
}
