import {Alert, AlertColor, Paper, styled} from "@mui/material"
import React, {useState} from "react";
import BackstageNoHeaderLayout from "@@components/backend/layout/BackstageNoHeaderLayout";
import LanguageSelector from "@@components/backend/common/LanguageSelector";
import ThemeSwitcher from "@@components/backend/common/ThemeSwitcher";
import SystemChecking from "@@components/backend/system/login/SystemChecking";
import ForgotPasswordForm from "@@components/backend/system/login/ForgotPasswordForm";
import LoginForm from "@@components/backend/system/login/LoginForm";
import useTranslation from "next-translate/useTranslation";
import _ from "lodash";

export const Root = styled('div')(({theme}) => ({
    "&": {
        display: "flex",
        justifyContent: "center",
        paddingTop: 40,
        [theme.breakpoints.up("sm")]: {
            minHeight: "100vh",
            alignItems: "center",
            paddingTop: 0,
        }
    },
    "& .paper": {
        padding: theme.spacing(3),
        width: 400,
        maxWidth: "100%",
    },
    "& .bottomBox": {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "20px",
    },
}));

type StateProp = {
    showControl: string,
    mailSupport: boolean,
    socialLogin?: { [index: string]: string },
    loginLockMinute: number,
    formStatus: {
        text: string,
        severity: AlertColor,
    },
}

export default function Page() {
    const {t} = useTranslation("backstage");
    const [state, setState] = useState<StateProp>({
        showControl: 'SystemChecking',
        mailSupport: false,
        loginLockMinute: 0,
        formStatus: {
            text: "",
            severity: "info",
        },
    })

    return <BackstageNoHeaderLayout>
        <Root className="root">
            <Paper className="paper" elevation={24}>
                {!_.isEmpty(state.formStatus.text) &&
                    <Alert severity={state.formStatus.severity}
                           style={{marginBottom: 10}}>{t(state.formStatus.text)}</Alert>}
                {{
                    "SystemChecking": <SystemChecking setState={setState}/>,
                    "LoginForm": <LoginForm state={state} setState={setState}/>,
                    "ForgotPassword": <ForgotPasswordForm setState={setState}/>,
                }[state.showControl]}
                <div className="bottomBox">
                    <LanguageSelector/>
                    <ThemeSwitcher/>
                </div>
            </Paper>
        </Root>
    </BackstageNoHeaderLayout>
};