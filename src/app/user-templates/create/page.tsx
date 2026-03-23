"use client";
import {
    BorderBoxWithLabel,
    CancelButton,
    ErrorMessage,
    FormAutocomplete,
    FormFieldContainer,
    FormRow,
    FormTextInput,
    Loading,
    OverlayLoading,
    SaveButton,
    SnackbarMessage,
} from "@/components";
import { useHeader } from "@/contexts";
import {
    SchoolFunctionsAPI,
    UserRolesAPI,
    UserTemplateAPI,
} from "@/services";
import {
    ErrorMessageType,
    SnackbarDataType,
} from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import {
    Box,
    Checkbox,
    FormControlLabel,
    Grid,
    InputAdornment,
    OutlinedInput,
    Stack,
    Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import useSWR, { mutate } from "swr";
import * as yup from "yup";
import { SchoolFunction } from "@/types/school-function";

const schema = yup.object({
    name: yup.string().required("Name is required"),
    userRole: yup
        .object({
            id: yup.number().required(),
            name: yup.string().required(),
        })
        .required("User Role is required"),
    school_function_ids: yup
        .array()
        .of(yup.number())
        .min(1, "At least one School function must be selected")
        .required("School functions are required"),
});

type IFormInput = yup.InferType<typeof schema>;

export default function CreateUserTemplatePage() {
    const router = useRouter();
    const { setTitle } = useHeader();
    const {
        reset,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<IFormInput>({
        resolver: yupResolver(schema),
        defaultValues: {
            name: "",
            userRole: undefined,
            school_function_ids: [],
        },
    });
    const [errMsg, setErrMsg] = useState<ErrorMessageType>({ open: false });
    const [openOverlayLoading, setOpenOverlayLoading] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarDataType>({ open: false });
    const [search, setSearch] = useState("");


    const { data: userRoleList, isLoading: isUserRolesLoading } = useSWR("/api/user-roles", () =>
        UserRolesAPI.getList(),
    );
    const { data: schoolFunctions, isLoading: isSchoolFunctionsLoading } = useSWR("/api/school-functions", () =>
        SchoolFunctionsAPI.getList(),
    );
    const groupedSchoolFunctions = useMemo(() => {
        if (!schoolFunctions) return {};
        const keyword = search.toLowerCase();
        const filtered = schoolFunctions.filter(
            (func) =>
                !keyword ||
                func.name.toLowerCase().includes(keyword) ||
                func.groupName?.toLowerCase().includes(keyword)
        );
        const groups: Record<string, SchoolFunction[]> = {};
        filtered.forEach((func) => {
            const groupKey = func.groupName || "Other";
            if (!groups[groupKey]) groups[groupKey] = [];
            groups[groupKey].push(func);
        });
        return groups;
    }, [schoolFunctions, search]);

    useEffect(() => {
        setTitle("User Template");
    }, []);

    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            const reqData = {
                name: formData.name,
                userRoleId: formData.userRole.id,
                userTemplateFunctions: (formData.school_function_ids || []).filter((id): id is number => id !== undefined).map((id: number) => ({
                    schoolFunctionId: id
                })),
            };

            const res = await UserTemplateAPI.create(reqData as any);
            await mutate("/api/user-templates");
            setSnackbar({
                open: true,
                text: res.message || "User Template is successfully created.",
                type: "success",
            });
            reset();
        } catch (error) {
            setErrMsg({
                open: true,
                title: "Failed to create User Template.",
                error,
            });
        } finally {
            setOpenOverlayLoading(false);
        }
    };
    if (isUserRolesLoading || isSchoolFunctionsLoading) {
        return <Loading open={true} />;
    }
    return (
        <Box sx={{ height: "100%", overflowY: "auto" }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={1.5}>
                    <Box>
                        <Typography
                            variant="h4"
                            component="h1"
                            gutterBottom
                            sx={{ fontSize: 16, fontWeight: 500 }}
                        >
                            Add a new user template
                        </Typography>
                    </Box>

                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormTextInput
                                    name="name"
                                    control={control}
                                    label="Name"
                                    placeholder="enter user template name"
                                />
                            </Box>
                        </FormFieldContainer>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormAutocomplete
                                    name="userRole"
                                    control={control}
                                    label="User Role"
                                    placeholder="please choose user role"
                                    options={userRoleList || []}
                                    getOptionLabel={(option) => option.name}
                                    isOptionEqualToValue={(option, value) =>
                                        option.id === value?.id
                                    }
                                />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>

                    <Box>
                        <BorderBoxWithLabel label="Template" >

                            <Box
                                sx={{
                                    width: "250px",
                                    mb: 2,
                                    position: "sticky",
                                    top: 0,
                                    backgroundColor: "white",
                                    zIndex: 1100,
                                }}
                            >
                                <OutlinedInput
                                    fullWidth
                                    placeholder="Name"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <SearchIcon />
                                        </InputAdornment>
                                    }
                                />
                            </Box>

                            <Controller
                                name="school_function_ids"
                                control={control}
                                rules={{
                                    validate: (value: (number | undefined)[] | undefined) =>
                                        (value?.length ?? 0) > 0 ||
                                        "At least one School function must be selected",
                                }}
                                render={({ field, fieldState: { error } }) => (
                                    <>
                                        {Object.entries(groupedSchoolFunctions).map(
                                            ([group, functions]) => {
                                                const allSelected = functions.every((f) =>
                                                    field.value.includes(f.id)
                                                );
                                                const someSelected = functions.some((f) =>
                                                    field.value.includes(f.id)
                                                );
                                                return (
                                                    <Box key={group}>
                                                        <FormControlLabel
                                                            control={
                                                                <Checkbox
                                                                    checked={allSelected}
                                                                    indeterminate={!allSelected && someSelected}
                                                                    onChange={(e) => {
                                                                        const newValue = [...field.value];
                                                                        if (e.target.checked) {
                                                                            functions.forEach((f) => {
                                                                                if (!newValue.includes(f.id)) {
                                                                                    newValue.push(f.id);
                                                                                }
                                                                            });
                                                                        } else {
                                                                            functions.forEach((f) => {
                                                                                const index = newValue.indexOf(f.id);
                                                                                if (index > -1) {
                                                                                    newValue.splice(index, 1);
                                                                                }
                                                                            });
                                                                        }
                                                                        field.onChange(newValue);
                                                                    }}
                                                                />
                                                            }
                                                            label={
                                                                <Typography fontWeight={600}>
                                                                    {group}
                                                                </Typography>
                                                            }
                                                        />
                                                        <Grid container spacing={2} pl={4} pt={1}>
                                                            {functions.map((func) => (
                                                                <FormControlLabel
                                                                    key={func.id}
                                                                    control={
                                                                        <Checkbox
                                                                            checked={field.value.includes(func.id)}
                                                                            onChange={(e) => {
                                                                                const newValue = [...field.value];
                                                                                if (e.target.checked) {
                                                                                    newValue.push(func.id);
                                                                                } else {
                                                                                    const index = newValue.indexOf(
                                                                                        func.id
                                                                                    );
                                                                                    if (index > -1) {
                                                                                        newValue.splice(index, 1);
                                                                                    }
                                                                                }
                                                                                field.onChange(newValue);
                                                                            }}
                                                                            value={func.id}
                                                                        />
                                                                    }
                                                                    label={func.name}
                                                                    sx={{ width: { xs: "100%", sm: "auto" } }}
                                                                />
                                                            ))}
                                                        </Grid>
                                                    </Box>
                                                );
                                            }
                                        )}

                                        <Typography color="warning">
                                            {schoolFunctions === undefined
                                                ? "Failed to load School Functions"
                                                : schoolFunctions?.length === 0
                                                    ? "No School Functions available"
                                                    : error?.message}
                                        </Typography>
                                    </>
                                )}
                            />
                        </BorderBoxWithLabel>
                    </Box>
                    <Stack direction="row" spacing={2} justifyContent="flex-start">
                        <SaveButton type="submit" />
                        <CancelButton onClick={() => router.back()} />
                    </Stack>
                </Stack>
            </Box>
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
}
