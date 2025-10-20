import RenderControl from "@@components/backend/common/form/RenderControl";
import {Button} from "@mui/material";
import {LoginFormStyle} from "@@components/backend/system/login/LoginForm";
import React from "react";
import useBackstageForm from "@@hooks/useBackstageForm";
import {encryptPassword, useChangePassword} from "@@hooks/service/backstage/adminUserService";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import useTranslation from "next-translate/useTranslation";
import {ControlConfigType} from "@@types/RenderControlType";
import * as yup from "yup";
import Trans from "next-translate/Trans";
import {useRouter} from "next/router";

const fieldConfig: { [index: string]: ControlConfigType } = {
    password: {
        validate: yup.string()
            .min(6, "error_message.too_short")
            .max(16, "error_message.too_long")
            .required("error_message.required"),
        fieldProp: {
            type: "password",
            label: <Trans i18nKey="backstage:profile.password"/>,
            required: true,
        },
    },
    password_confirmation: {
        validate: yup.string()
            .required("error_message.required")
            .oneOf([yup.ref("password"), null], "error_message.password_mismatch"),
        fieldProp: {
            type: "password",
            label: <Trans i18nKey="backstage:profile.password_confirmation"/>,
            required: true,
        },
    },
};

export default function ResetPasswordForm({setState}) {
    const {t} = useTranslation("backstage");
    const saveMutate = useChangePassword()
    const router = useRouter();
    const {values, handleSubmit, isSubmitting, ...formik} = useBackstageForm({
        fieldConfig,

        onSubmit: async (values) => {

            const {password_confirmation, ...sendData} = values;
            saveMutate.mutate(encryptPassword(sendData), {
                onSuccess: async () => {
                    await router.push(BACKSTAGE_ROUTE.dashboard.url, undefined, {
                        locale: router.locale,
                    });
                },
                onError: (err: Error) => {
                    setState(prevState => ({...prevState, formStatus: {severity: "error", text: err.message}}))
                },
            })
        },
    });

    return <LoginFormStyle>
        <form onSubmit={handleSubmit} autoComplete="off" noValidate>
            <section>
                {Object.keys(fieldConfig).map((id: string) => (
                    <RenderControl
                        key={id}
                        {...fieldConfig[id].fieldProp}
                        name={id}
                        formik={formik}
                        value={values[id]}
                    />
                ))}
                <div className={"btnWrapper"}>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="primary"
                        disabled={isSubmitting}>
                        {t("global.submit")}
                    </Button>
                </div>
            </section>
        </form>
    </LoginFormStyle>

}