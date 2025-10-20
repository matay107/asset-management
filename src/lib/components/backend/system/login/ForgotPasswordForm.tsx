import {Button, Typography} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import React from "react";
import * as yup from "yup";
import RenderControl from "@@components/backend/common/form/RenderControl";
import {useForgotPassword} from "@@hooks/service/backstage/adminUserService";
import {LoginFormStyle} from "@@components/backend/system/login/LoginForm";
import useBackstageForm from "@@hooks/useBackstageForm";
import {ControlConfigType} from "@@types/RenderControlType";
import Trans from 'next-translate/Trans'

const fieldConfig: { [index: string]: ControlConfigType } = {
    email: {
        validate: yup.string().email("error_message.email_not_valid").required("error_message.required"),
        fieldProp: {
            type: "email",
            label: <Trans i18nKey="backstage:profile.email"/>,
            required: true,
            autoFocus: true,
        },
    }
};

export default function ForgotPasswordForm({setState}) {
    const {t} = useTranslation("backstage");
    const forgotPasswordMutate = useForgotPassword();
    const {values, handleSubmit, isSubmitting, ...formik} = useBackstageForm({
        fieldConfig,
        onSubmit: async (values) => {
            forgotPasswordMutate.mutate(values, {
                onSuccess: (data) => {
                    setState(prevState => ({...prevState, formStatus: {severity: "info", text: data.message[0]}}))
                },
                onError: (err: Error) => {
                    setState(prevState => ({...prevState, formStatus: {severity: "error", text: err.message}}))
                }
            })
        },
    });

    const showLogin = () => {
        setState(prevState => ({...prevState, showControl: "LoginForm"}));
    }

    return (
        <LoginFormStyle>
            <form onSubmit={handleSubmit} autoComplete="off" noValidate>
                <Typography style={{width: "100%"}} variant="h1">
                    {t("login.forgot_password")}
                </Typography>
                {Object.keys(fieldConfig).map((id: string) =>
                    <RenderControl
                        key={id}
                        {...fieldConfig[id].fieldProp}
                        name={id}
                        formik={formik}
                        value={values[id]}/>
                )}
                <div className={"btnWrapper"}>
                    <Button type="submit" fullWidth variant="contained" color="primary" disabled={isSubmitting}>
                        {t("reset_password.reset_password_head")}
                    </Button>
                </div>
                <div className={"forgotWrapper"}>
                    <Button color="primary" onClick={showLogin} disabled={isSubmitting}>
                        {t("login.return_to_sign_in")}
                    </Button>
                </div>
            </form>
        </LoginFormStyle>
    );
}