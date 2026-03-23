import { FeeSetUp, FeeSetupItems, Grade } from "@/types";
import { AcademicYear } from "@/types";

 export type CreateFeeSetupRequest = {
    name: string;
    academicYearId: number;
    gradeId: number;
   studentType: "old" | "new";
   feeSetupItems: FeeSetupItems[];
}
 export type UpdateFeeSetupRequest = {
    name: string;
    academicYearId: number;
    gradeId: number;
   studentType: "old" | "new";
   feeSetupItems: FeeSetupItems[];
}
export type GetFeeSetupListRes = (FeeSetUp & 
    {
    academicYear: AcademicYear;
    grade: Grade;
    }
)[];

export type GetFeeSetupDetailRes = (FeeSetUp & 
    {
    academicYear: AcademicYear;
    grade: Grade;
    }
);