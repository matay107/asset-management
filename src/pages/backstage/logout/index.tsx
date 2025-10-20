import React, {useEffect} from 'react';
import {useRouter} from "next/router";
import BackstageNoHeaderLayout from "@@components/backend/layout/BackstageNoHeaderLayout";
import {Paper, styled, Typography} from "@mui/material";
import useTranslation from "next-translate/useTranslation";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";

export const FormWrapperStyled = styled('div')(({theme}) => ({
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
        textAlign: "center"
    },
}));


export default function Page() {
    const router = useRouter()
    const {t} = useTranslation("backstage");
    const {clearAdminData} = useAdminUserContext()

    useEffect(() => {
        (async () => {
            clearAdminData()
            await router.push(BACKSTAGE_ROUTE.login.url, undefined);
        })()
    }, []);

    return <BackstageNoHeaderLayout>
        <FormWrapperStyled className="root">
            <Paper className="paper" elevation={24}>
                <Typography variant="h2">{t('profile.logout')}</Typography>
            </Paper>
        </FormWrapperStyled>
    </BackstageNoHeaderLayout>
}