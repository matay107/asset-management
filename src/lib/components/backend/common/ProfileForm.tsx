import {Button, CardContent, CardHeader, Drawer, Icon, styled, Typography} from "@mui/material"
import React, {useEffect} from "react";
import * as yup from "yup";
import RenderControl from "@@components/backend/common/form/RenderControl";
import useTranslation from "next-translate/useTranslation";
import {encryptPassword, useSaveUser} from "@@hooks/service/backstage/adminUserService";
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

const fieldConfig = {
    name: {
        validate: yup.string()
            .max(50, "error_message.too_long")
            .required("error_message.required"),
    },
    email: {
        validate: yup.string()
            .email("error_message.email_not_valid")
            .required("error_message.required"),
        fieldProp: {
            type: "email",
        }
    },
}

type Props = {
    open: boolean;
    setOpen: (boolean) => void;
}


export default function ProfileForm({open, setOpen}: Props) {
    const {adminData} = useAdminUserContext()
    const saveMutate = useSaveUser(adminData.id)
    const {t} = useTranslation("backstage");
    const {values, handleSubmit, isSubmitting, dirty, resetForm, ...formik} = useBackstageForm({
        fieldConfig,
        onSubmit: async (values) => {
            await saveMutate.mutate(encryptPassword(values), {
                onSettled: () => {
                    resetForm({values})
                    setOpen(false);
                }
            })
        }
    });

    useEffect(() => {
        resetForm({
            values: {
                name: adminData.name,
                email: adminData.email
            }
        })

    }, []);

    return <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Root>
            <form onSubmit={handleSubmit} className={"form"} noValidate autoComplete="off">
                <CardHeader
                    className={"cardHeader"}
                    avatar={<Icon>fingerprint</Icon>}
                    action={<Button type="submit" variant="contained" color="primary"
                                    disabled={!dirty || isSubmitting}> {t("global.save")} </Button>}
                    title={<Typography variant="h4">{t("profile.main")}</Typography>}
                />
                <CardContent>
                    {Object.keys(fieldConfig).map(id =>
                        <RenderControl
                            key={id}
                            {...fieldConfig[id].fieldProp}
                            name={id}
                            label={t(`profile.${id}`)}
                            required={true}
                            formik={formik}
                            value={values[id]}
                        />
                    )}
                </CardContent>
            </form>
        </Root>
    </Drawer>
}