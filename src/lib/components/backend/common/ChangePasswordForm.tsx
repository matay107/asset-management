import {Button, CardContent, CardHeader, Drawer, Icon, styled, Typography} from "@mui/material"
import RenderControl from "@@components/backend/common/form/RenderControl";
import React from "react";
import * as yup from "yup";
import useTranslation from "next-translate/useTranslation";
import {encryptPassword, useChangePassword} from "@@hooks/service/backstage/adminUserService";
import useBackstageForm from "@@hooks/useBackstageForm";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";

const Root = styled("section")(({theme}) => ({
    "&": {
        width: "30vw",
        minWidth: 250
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
}));

type Props = {
    open: boolean;
    setOpen: (boolean) => void;
}

export default function ChangePasswordForm({open, setOpen}: Props) {
    const {adminData} = useAdminUserContext()
    const saveMutate = useChangePassword()
    const {t} = useTranslation("backstage");

    let config = {}

    if (adminData.password) {
        config = {
            ...config,
            old_password: {
                validate: yup.string()
                    .min(6, "error_message.too_short")
                    .max(16, "error_message.too_long")
                    .required("error_message.required"),
            },
        }
    }

    config = {
        ...config,
        password: {
            validate: yup.string()
                .min(6, "error_message.too_short")
                .max(16, "error_message.too_long")
                .required("error_message.required"),
        },
        password_confirmation: {
            type: "password",
            validate: yup.string()
                .oneOf([yup.ref('password'), null], "error_message.password_mismatch")
                .required("error_message.required"),
            fieldProp: {}
        },
    }

    const {
        initialValues, values, handleSubmit, isSubmitting, dirty, resetForm, ...formik
    } = useBackstageForm({
        fieldConfig: config,
        onSubmit: async (values) => {
            const {password_confirmation, ...sendData} = values;
            await saveMutate.mutate(encryptPassword(sendData), {
                onSettled: () => {
                    resetForm(initialValues)
                    setOpen(false);
                }
            })
        }
    });

    return <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Root>
            <form onSubmit={handleSubmit} className={"form"}>
                <CardHeader
                    className={"cardHeader"}
                    avatar={<Icon>vpn_key</Icon>}
                    action={<Button type="submit" variant="contained" color="primary"
                                    disabled={!dirty || isSubmitting}> {t("global.save")} </Button>}
                    title={<Typography variant="h4">{t("profile.change_password")}</Typography>}/>
                <CardContent>
                    {Object.keys(config).map(id =>
                        <RenderControl
                            key={id}
                            {...config[id].fieldProp}
                            name={id}
                            formik={formik}
                            label={t(`profile.${id}`)}
                            required={true}
                            type="password"
                            value={values[id]}
                        />
                    )}
                </CardContent>
            </form>
        </Root>
    </Drawer>
}