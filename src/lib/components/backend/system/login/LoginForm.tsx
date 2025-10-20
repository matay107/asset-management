import {Alert, Button, styled, Typography} from "@mui/material";
import useTranslation from "next-translate/useTranslation";
import React, {useEffect} from "react";
import * as Yup from "yup";
import {ApiResponseProp} from "@@types/BaseCMSTypes";
import {DATE_FORMAT, STORAGE,} from "@@enum/ProjectEnum";
import SocialLoginButton from "@@components/backend/common/SocialLoginButton";
import RenderControl from "@@components/backend/common/form/RenderControl";
import moment from "moment";
import {useLogin} from "@@hooks/service/backstage/adminUserService";
import useBackstageForm from "@@hooks/useBackstageForm";
import {ControlConfigType} from "@@types/RenderControlType";
import Trans from "next-translate/Trans";
import _ from "lodash";
import cryptHelper from "@@helper/client/cryptHelper";

export const LoginFormStyle = styled("main")(({theme}) => ({
    "& .socialSelector": {
        display: "flex",
        justifyContent: "center",
    },
    "& .orBlock": {
        textAlign: "center",
        marginTop: theme.spacing(4),
        marginBottom: theme.spacing(2),
    },
    "& .forgotWrapper": {
        textAlign: "right",
        "& button": {
            textTransform: "lowercase",
        },
    },
    "& .btnWrapper": {
        marginTop: theme.spacing(2),
        marginBottom: theme.spacing(2),
    },
    "& .alert": {
        marginTop: theme.spacing(2),
    },

    "& .autoLogin": {
        background: "#ff0000",
        color: "#ffffff",
        position: "absolute",
        top: 0,
        right: 0,
    }
}));

const fieldConfig: { [index: string]: ControlConfigType } = {
    email: {
        validate: Yup.string()
            .email("error_message.email_not_valid")
            .required("error_message.required"),
        fieldProp: {
            type: "email",
            label: <Trans i18nKey="backstage:profile.email"/>,
            required: true,
            autoFocus: true,
        },
    },
    password: {
        validate: Yup.string()
            .min(6, "error_message.too_short")
            .max(16, "error_message.too_long")
            .required("error_message.required"),
        fieldProp: {
            type: "password",
            label: <Trans i18nKey="backstage:profile.password"/>,
            required: true,
        },
    },
};

const lockTimeInMinute = 5;
const maxLogin = 5;

export default function LoginForm({state, setState}) {
    const {t} = useTranslation("backstage");
    const loginMutate = useLogin();
    const {values, handleSubmit, resetForm, submitCount, isSubmitting, ...formik} =
        useBackstageForm({
            fieldConfig,
            onSubmit: (values) =>
                loginMutate.mutate(
                    {
                        email: values.email,
                        password: cryptHelper.encryptData(values.password),
                        channel: "form",
                    },
                    {
                        onError: (err: Error) => {
                            setState(prevState => ({...prevState, formStatus: {severity: "error", text: err.message}}))
                        },
                    }
                ),
        });
    const handleSocialLogin = async (response: ApiResponseProp) => {
        if (response.status === "success") {
            loginMutate.mutate(
                {
                    name: response.result.name,
                    email: response.result.email,
                    channel: "social",
                    imageUrl: response.result.imageUrl,
                },
                {
                    onError: (err: Error) => {
                        setState(prevState => ({...prevState, formStatus: {severity: "error", text: err.message}}))
                    },
                }
            );
        }
    };
    const autoLogin = async () => {
        loginMutate.mutate(
            {
                email: "test@test.com",
                channel: "auto_login",
            },
            {
                onError: (err: Error) => {
                    setState(prevState => ({...prevState, formStatus: {severity: "error", text: err.message}}))
                },
            }
        );
    };
    const showForgotPassword = () => {
        setState(prevState => ({...prevState, showControl: "ForgotPassword"}));
    }

    useEffect(() => {
        const lock_until = typeof window !== "undefined" && localStorage.getItem(STORAGE.LOCK_TIME);
        if (lock_until !== null) {
            const lockDuration = moment(lock_until).diff(moment(), "minutes");
            setTimeout(
                () => setState((prevState) => ({...prevState, loginLockMinute: 0})),
                lockDuration * 60 * 1000
            );
            setState((prevState) => ({...prevState, loginLockMinute: lockDuration,}));
        }
    }, []);

    useEffect(() => {
        if (submitCount >= maxLogin) {
            const lockDuration = lockTimeInMinute;
            const lockTime = moment()
                .add(lockDuration, "minutes")
                .format(DATE_FORMAT.LOG_DATE);
            localStorage.setItem(STORAGE.LOCK_TIME, lockTime);
            setState((prevState) => ({...prevState, loginLockMinute: lockDuration,}));
            setTimeout(() => {
                setState((prevState) => ({...prevState, loginLockMinute: 0}));
                resetForm({submitCount: 0});
            }, lockDuration * 60 * 1000);
        }
    }, [submitCount]);

    if (state.loginLockMinute > 0) {
        return <Alert severity="error">{t("login.login_lock", {duration: state.loginLockMinute})}</Alert>
    }


    return (
        <LoginFormStyle>
            {process.env.NODE_ENV !== "production" &&
                <Button onClick={autoLogin} variant="contained" className={"autoLogin"}>Auto Login</Button>
            }
            <form onSubmit={handleSubmit} autoComplete="off" noValidate>
                <Typography style={{width: "100%"}} variant="h1">{t("login.sign_in")}</Typography>
                {Object.keys(fieldConfig).map((id: string) => (
                    <RenderControl key={id} name={id} formik={formik} value={values[id]}
                                   {...fieldConfig[id].fieldProp} />
                ))}
                {state.mailSupport && (
                    <div className={"forgotWrapper"}>
                        <Button onClick={showForgotPassword}>{t("login.forgot_password")}</Button>
                    </div>
                )}
                <div className={"btnWrapper"}>
                    <Button type="submit" disabled={loginMutate.isLoading} fullWidth variant="contained"
                            color="primary">
                        {t("login.sign_in")}
                    </Button>
                </div>
            </form>


            {Object.values(state.socialLogin).some(v => !_.isEmpty(v)) && (
                <>
                    <div className={"orBlock"}>{t("component.login.social_login")}</div>
                    <div className={"socialSelector"}>
                        {Object.entries(state.socialLogin)
                            .filter(([k, v]) => v !== "")
                            .map(([k, v]) => (
                                <SocialLoginButton
                                    key={k}
                                    appId={String(v)}
                                    provider={k}
                                    onLoginSuccess={handleSocialLogin}
                                    onLoginFail={handleSocialLogin}
                                />
                            ))}
                    </div>
                </>
            )}
        </LoginFormStyle>
    );
}
