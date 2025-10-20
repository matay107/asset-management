import React, { useEffect, useMemo, useCallback } from "react";
import * as yup from "yup";
import _ from "lodash";
import { Button, CardContent, CardHeader, Drawer, Icon, styled, Switch, Typography } from "@mui/material"
import { BACKSTAGE_ROUTE } from "@@enum/ProjectEnum";
import RenderControl from "@@components/backend/common/form/RenderControl";
import useTranslation from "next-translate/useTranslation";
import RoleTable from "@@components/backend/user/RoleTable";
import { encryptPassword, useSaveUser } from "@@hooks/service/backstage/adminUserService";
import useBackstageFormRHF from "@@hooks/useBackstageFormRHF";
import { AdminUser, PermissionProp } from "@@types/BaseCMSTypes";
import Trans from 'next-translate/Trans'

const Root = styled("section")(({ theme }) => ({
    "&": {
        width: "50vw",
        minWidth: 400
    },
    "& .form": {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    },
    "& .cardHeader": {
        position: "sticky",
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.palette.secondary.main,
        zIndex: theme.zIndex.tooltip
    },
    "& .grid": {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        columnGap: theme.spacing(2)
    }
}));

type UserFormProp = {
    query: any,
    userFormData: { open: boolean, data?: AdminUser },
    setState: (prevState) => void,
    perm: PermissionProp
}

export default function UserForm({ query, userFormData, setState, perm }: UserFormProp) {
    const { t } = useTranslation("backstage");
    const saveMutate = useSaveUser(userFormData.data?.id)

    // Memoize fieldConfig เพื่อป้องกัน re-creation
    const fieldConfig = useMemo(() => ({
        name: {
            validate: yup.string()
                .max(50, "error_message.too_long")
                .required("error_message.required"),
            fieldProp: {
                label: <Trans i18nKey="backstage:profile.name" />,
                required: true,
            }
        },
        email: {
            validate: yup.string()
                .email("error_message.email_not_valid")
                .required("error_message.required"),
            fieldProp: {
                label: <Trans i18nKey="backstage:profile.email" />,
                type: "email",
                required: true
            }
        },
        password: {
            validate: yup.string()
                .min(6, "error_message.too_short")
                .max(16, "error_message.too_long"),
            fieldProp: {
                type: "password",
                label: <Trans i18nKey="backstage:profile.password" />,
            }
        },
        password_confirmation: {
            validate: yup.string()
                .oneOf([yup.ref('password'), null], "error_message.password_mismatch"),
            fieldProp: {
                type: "password",
                label: <Trans i18nKey="backstage:profile.password_confirmation" />,
            }
        },
        super_admin: {
            fieldProp: {
                type: "no_control",
                defaultValue: true
            }
        },
        role: {
            fieldProp: {
                type: "no_control",
                defaultValue: []
            }
        },
        id: {
            fieldProp: {
                type: "no_control",
                defaultValue: null
            }
        }
    }), []); // ไม่มี dependency เพราะเป็น static config

    // Memoize onSubmit function
    const handleFormSubmit = useCallback(async (values) => {
        let { id, password_confirmation, super_admin, role, ...sendData } = values;
        sendData = { ...sendData, role: super_admin ? "super_admin" : role };
        if (!_.isEmpty(id)) {
            sendData = { ...sendData, id };
        }
        saveMutate.mutate(encryptPassword(sendData), {
            onSettled: async () => {
                await query.refetch()
                setState(prevState => ({
                    ...prevState,
                    userFormData: { open: false, data: null, },
                }))
                // ไม่เรียก resetForm() ที่นี่ เพราะจะทำให้เกิด loop
            }
        })
    }, [saveMutate, query, setState]);

    const {
        handleSubmit,
        isSubmitting,
        submitForm,
        dirty,
        resetForm,
        control,
        watch,
        setValue
    } = useBackstageFormRHF({
        fieldConfig,
        rawData: userFormData.data,
        onSubmit: handleFormSubmit
    });

    // ใช้ watch เฉพาะ field ที่ต้องการ
    const superAdminValue = watch('super_admin');
    const roleValue = watch('role');

    const handleClose = () => {
        setState(prevState => ({
            ...prevState,
            userFormData: { open: false, data: null, },
        }))
    }

    const handleSuperAdminChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setValue('super_admin', event.target.checked);
    }

    const handleRoleChange = (field, value) => {
        setValue(field, value);
    }

    // Stable data ref เพื่อป้องกัน infinite loop
    const userDataRef = useMemo(() => userFormData.data, [JSON.stringify(userFormData.data)]);

    useEffect(() => {
        if (userDataRef) {
            let additionData: any = { super_admin: false, password: "", password_confirmation: "" };
            if (userDataRef.role === "super_admin") {
                additionData = { ...additionData, role: [], super_admin: true }
            }

            const newValues = { ...(_.pick(userDataRef, Object.keys(fieldConfig))), ...additionData };
            resetForm({ values: newValues });
        } else {
            resetForm();
        }
    }, [userDataRef, fieldConfig]); // ใช้ userDataRef แทน userFormData.data

    return <Drawer anchor="right" open={userFormData.open} onClose={handleClose}>
        <Root>
            <form onSubmit={handleSubmit} className={"form"}>
                <CardHeader
                    className={"cardHeader"}
                    avatar={<Icon>{BACKSTAGE_ROUTE.user.icon}</Icon>}
                    action={perm.edit && <Button
                        type="submit" variant="contained" color="primary"
                        disabled={!dirty || isSubmitting}> {t("global.save")} </Button>}
                    title={<Typography variant="h4">{t("profile.detail")}</Typography>}
                />
                <CardContent>
                    <div className={"grid"}>
                        {Object.keys(fieldConfig).map(id => {
                            // ข้าม field ที่เป็น no_control
                            if (fieldConfig[id].fieldProp?.type === 'no_control') {
                                return null;
                            }

                            return (
                                <RenderControl
                                    key={id}
                                    {...fieldConfig[id].fieldProp}
                                    disabled={!perm.edit}
                                    name={id}
                                    control={control} // ส่ง control โดยตรง
                                />
                            );
                        })}
                    </div>
                    {t("profile.super_admin")} : &nbsp;
                    <Switch
                        checked={superAdminValue || false}
                        onChange={handleSuperAdminChange}
                        color="primary"
                        name="super_admin"
                        inputProps={{ 'aria-label': 'primary checkbox' }}
                    />
                    {!superAdminValue && <RoleTable
                        values={{ role: roleValue }}
                        handleChange={handleRoleChange}
                    />}
                </CardContent>
            </form>
        </Root>
    </Drawer>
}