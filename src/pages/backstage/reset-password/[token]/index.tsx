import {Alert, AlertColor, Paper, Typography} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import {useRouter} from "next/router";
import React, {useEffect, useState} from "react";
import BackstageNoHeaderLayout from "@@components/backend/layout/BackstageNoHeaderLayout";
import LanguageSelector from "@@components/backend/common/LanguageSelector";
import ThemeSwitcher from "@@components/backend/common/ThemeSwitcher";
import {useGetByToken} from "@@hooks/service/backstage/adminUserService";
import {Root} from "@/pages/backstage";
import _ from "lodash";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";
import ResetPasswordForm from "@@components/backend/system/login/ResetPasswordForm";

export default function Page() {

    const router = useRouter();
    const token = router.query.token;
    const {t} = useTranslation("backstage");
    const {adminData, changeAdminData} = useAdminUserContext()
    const queryToken = useGetByToken(router.query.token);
    const [state, setState] = useState({
        formStatus: {
            text: _.isEmpty(token) ? "reset_password.token_mismatch" : "system_checking.main",
            severity: _.isEmpty(token) ? "error" : "info" as AlertColor,
        },
    })

    useEffect(() => {
        if (adminData.id) {
            setState(prevState => ({...prevState, formStatus: {severity: "error", text: ""}}))
        } else {
            switch (queryToken.status) {
                case "success":
                    changeAdminData(queryToken.data.result);
                    setState(prevState => ({...prevState, formStatus: {severity: "error", text: ""}}))
                    break;
                case "error":
                    setState(prevState => ({
                        ...prevState,
                        formStatus: {severity: "error", text: "reset_password.token_mismatch"}
                    }))
                    break;
            }
        }
    }, [adminData, queryToken.status])

    return <BackstageNoHeaderLayout>

        <Root>
            <Paper className={"paper"} elevation={24}>
                <Typography style={{width: "100%"}} variant="h1">{t("reset_password.reset_password_head")}</Typography>
                {state.formStatus.text !== "" && <Alert severity={state.formStatus.severity}
                                                        style={{marginTop: 20}}>{t(state.formStatus.text)}</Alert>}
                {state.formStatus.text === "" && <ResetPasswordForm setState={setState}/>}
                <div className={"bottomBox"}>
                    <LanguageSelector/>
                    <ThemeSwitcher/>
                </div>
            </Paper>
        </Root>
    </BackstageNoHeaderLayout>
}