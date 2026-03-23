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
    SnackbarMessage,
    UpdateButton,
} from "@/components";
import SearchIcon from "@mui/icons-material/Search";
import { useHeader } from "@/contexts";
import { SchoolFunctionsAPI, UserRolesAPI, UserTemplateAPI } from "@/services";
import { ErrorMessageType, SnackbarDataType } from "@/types";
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
import { useParams, useRouter } from "next/navigation";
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
        .of(yup.number().required())
        .min(1, "At least one School function must be selected")
        .required("School functions are required"),
});

type IFormInput = yup.InferType<typeof schema>;

export default function UpdateUserTemplatePage() {
    const router = useRouter();
    const { id } = useParams();
    const templateId = Number(id);
    const { setTitle } = useHeader();
    const [loading, setLoading] = useState(false);


    const {
        reset,
        control,
        handleSubmit,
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

    const { data: userTemplate } = useSWR(
        `/api/user-templates/${templateId}`,
        () => UserTemplateAPI.getById(templateId),
    );
    const { data: userRoleList, isLoading: isUserRolesLoading } = useSWR(
        "/api/user-roles",
        () => UserRolesAPI.getList(),
    );
    const { data: schoolFunctions, isLoading: isSchoolFunctionsLoading } = useSWR(
        "/api/school-functions",
        () => SchoolFunctionsAPI.getList(),
    );

    useEffect(() => {
        if (userTemplate) {
            // Extract school function IDs from userTemplateFunctions
            let schoolFunctionIds: number[] = [];
            
            if (userTemplate.userTemplateFunctions && Array.isArray(userTemplate.userTemplateFunctions) && userTemplate.userTemplateFunctions.length > 0) {
                schoolFunctionIds = userTemplate.userTemplateFunctions.map((func: any) => 
                    func.schoolFunctionId || func.school_function_id
                );
            } else if (userTemplate.schoolFunctions && Array.isArray(userTemplate.schoolFunctions) && userTemplate.schoolFunctions.length > 0) {
                schoolFunctionIds = userTemplate.schoolFunctions.map((func: any) => 
                    func.id || func.schoolFunctionId || func.school_function_id
                );
            }
                        
            reset({
                name: userTemplate.name,
                userRole: userTemplate.userRole,
                school_function_ids: schoolFunctionIds,
            });
        }
    }, [userTemplate, reset]);

    const groupedSchoolFunctions = useMemo(() => {
        if (!schoolFunctions) return {};
        const keyword = search.toLowerCase();
        const filtered = schoolFunctions.filter(
            (func) =>
                !keyword ||
                func.name.toLowerCase().includes(keyword) ||
                func.groupName?.toLowerCase().includes(keyword),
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
    }, [setTitle]);


    const onSubmit: SubmitHandler<IFormInput> = async (formData) => {
        try {
            setOpenOverlayLoading(true);
            const reqData = {
                name: formData.name,
                userRoleId: formData.userRole?.id as number,
                userTemplateFunctions: (formData.school_function_ids || []).filter((id): id is number => id !== undefined).map((id: number) => ({
                    schoolFunctionId: id
                })),
            };
            const res = await UserTemplateAPI.update(templateId, reqData as any);
            await mutate("/api/user-templates");
            setSnackbar({
                open: true,
                text: res.message || "User Template updated successfully.",
                type: "success",
            });
            // Add delay to allow user to see success message
            setTimeout(() => {
                router.push("/user-templates");
            }, 1000);
        } catch (error) {
            setErrMsg({ open: true, title: "Failed to update User Template."});
        } finally {
            setOpenOverlayLoading(false);
        }
    };

    const toggleFunctionId = (
        id: number,
        checked: boolean,
        currentIds: number[]
    ) => (checked ? [...currentIds, id] : currentIds.filter((fid) => fid !== id));

    if (isUserRolesLoading || isSchoolFunctionsLoading || loading) {
        return <OverlayLoading />;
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
                            Edit user template
                        </Typography>
                    </Box>
                    <FormRow>
                        <FormFieldContainer>
                            <Box sx={{ width: 300 }}>
                                <FormTextInput
                                    name="name"
                                    control={control}
                                    placeholder="enter user template name"
                                    label="Name"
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
                                    options={userRoleList}
                                    getOptionLabel={(option) => option.name}
                                    isOptionEqualToValue={(option, value) =>
                                        option.id === value?.id
                                    }
                                />
                            </Box>
                        </FormFieldContainer>
                    </FormRow>
                    <Box>
                        <BorderBoxWithLabel label="School Functions">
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
                                    placeholder="Search"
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
                                    validate: (val) =>
                                        val.length > 0 || "Select at least one function",
                                }}
                                render={({ field, fieldState: { error } }) => {
                                    return (
                                        <>
                                            {Object.entries(groupedSchoolFunctions).map(
                                                ([group, functions]) => (
                                                    <Box sx={{ px: 2, zIndex: 0 }} key={group}>
                                                        <FormControlLabel
                                                            control={
                                                                <Checkbox
                                                                    checked={functions.every((f) =>
                                                                        field.value.includes(f.id)
                                                                    )}
                                                                    indeterminate={
                                                                        functions.some((f) =>
                                                                            field.value.includes(f.id)
                                                                        ) &&
                                                                        !functions.every((f) =>
                                                                            field.value.includes(f.id)
                                                                        )
                                                                    }
                                                                    onChange={(e) => {
                                                                        const updated = e.target.checked
                                                                            ? [
                                                                                ...field.value,
                                                                                ...functions
                                                                                    .filter(
                                                                                        (f) => !field.value.includes(f.id)
                                                                                    )
                                                                                    .map((f) => f.id),
                                                                            ]
                                                                            : field.value.filter(
                                                                                (id) =>
                                                                                    !functions.some((f) => f.id === id)
                                                                            );
                                                                        field.onChange(updated);
                                                                    }}
                                                                />
                                                            }
                                                            label={
                                                                <Typography fontWeight={600}>{group}</Typography>
                                                            }
                                                        />
                                                        <Grid container spacing={2} pl={4} pt={1}>
                                                            {functions.map((func) => (
                                                                <FormControlLabel
                                                                    key={func.id}
                                                                    control={
                                                                        <Checkbox
                                                                            checked={field.value.includes(func.id)}
                                                                            onChange={(e) =>
                                                                                field.onChange(
                                                                                    toggleFunctionId(
                                                                                        func.id,
                                                                                        e.target.checked,
                                                                                        field.value
                                                                                    )
                                                                                )
                                                                            }
                                                                        />
                                                                    }
                                                                    label={func.name}
                                                                    sx={{ width: { xs: "100%", sm: "auto" } }}
                                                                />
                                                            ))}
                                                        </Grid>
                                                    </Box>
                                                )
                                            )}
                                            {error && (
                                                <Typography color="error">{error.message}</Typography>
                                            )}
                                        </>
                                    );
                                }}
                            />
                        </BorderBoxWithLabel>
                    </Box>
                    <Stack direction="row" spacing={2} justifyContent="flex-start">
                        <UpdateButton type="submit" />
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
