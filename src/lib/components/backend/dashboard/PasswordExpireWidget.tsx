import {Card, CardContent, CardHeader, Grid, styled, Typography} from "@mui/material"
import {default as React, useEffect, useState} from "react";
import useTranslation from "next-translate/useTranslation";
import {DATE_FORMAT} from "@@enum/ProjectEnum";
import ProjectAvatar from "@@components/backend/common/ProjectAvatar";
import moment from "moment";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";

const Root = styled(Card)(({theme}) => ({
    "&.error": {
        borderLeftColor: theme.palette.error.light,
        backgroundColor: theme.palette.error.main
    },
    "&.warning": {
        borderLeftColor: theme.palette.warning.light,
        backgroundColor: theme.palette.warning.main
    },
    "&.info": {
        borderLeftColor: theme.palette.info.light,
        backgroundColor: theme.palette.info.main
    },
    "& .timeLeft": {
        fontSize: "6rem",
        lineHeight: "1.3em"
    },
}));

export default function PasswordExpireWidget() {
    const {adminData} = useAdminUserContext()
    const {t} = useTranslation("backstage");
    const [pwdExpire, setPwdExpire] = useState({
        timeLeft: 0,
        description: "-",
        color: "success",
    });

    useEffect(() => {
        if (adminData.passwordExpire) {
            const passwordExpire = moment(adminData.passwordExpire);
            const timeLeft = passwordExpire.diff(moment(), 'days');

            setPwdExpire({
                timeLeft,
                description: passwordExpire.format(DATE_FORMAT.SHORT_DATE),
                color:
                    (timeLeft < 10 && "error") ||
                    (timeLeft < 30 && "warning") ||
                    (timeLeft < 50 && "info") ||
                    "success"
            });
        }
    }, [adminData.passwordExpire]);

    return (adminData.passwordExpire && pwdExpire.timeLeft < 30 &&
        <Grid component="div" item={true} xs={12} sm={6} md={4} lg={3}>
            <Root className={pwdExpire.color} raised>
                <CardHeader
                    avatar={<ProjectAvatar src={adminData.imageUrl}>
                        {adminData.name}
                    </ProjectAvatar>}
                    title={t("dashboard.password_expire")}
                    subheader={pwdExpire.description}
                />
                <CardContent className="text-center" style={{paddingTop: 0}}>
                    <Typography className="timeLeft">
                        {pwdExpire.timeLeft}
                    </Typography>
                    <Typography>{t("global.day")}</Typography>
                </CardContent>
            </Root>
        </Grid>)

}