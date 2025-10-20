import {Card, CardContent, CardHeader, Grid, styled, Typography} from "@mui/material"
import {default as React, useMemo} from "react";
import useTranslation from "next-translate/useTranslation";
import {DATE_FORMAT} from "@@enum/ProjectEnum";
import clsx from "clsx";
import moment from "moment";
import {useCheckDomainExpire} from "@@hooks/service/backstage/systemService";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()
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
    "& .not_found": {
        height: 96,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(255,255,255,0.2)"
    },
}));

export default function DomainExpireWidget() {
    const {t} = useTranslation("backstage");
    const {data} = useCheckDomainExpire()

    const domainExpire = useMemo(() => {
        if (data?.result) {
            const expiry = moment(data.result);
            const timeLeft = expiry.diff(moment(), 'days');
            return {
                timeLeft: timeLeft,
                description: expiry.format(DATE_FORMAT.SHORT_DATE),
                color:
                    (timeLeft < 10 && "error") ||
                    (timeLeft < 30 && "warning") ||
                    (timeLeft < 50 && "info") ||
                    "success"
            }
        }

        return {
            timeLeft: 0,
            description: "-",
            color: "success"
        }

    }, [data])

    return (<Grid component="div" item={true} xs={12} sm={6} md={4} lg={3}>
        <Root className={domainExpire.color} raised>
            <CardHeader
                title={t("dashboard.domain_expire")}
                subheader={publicRuntimeConfig.DOMAIN}
            />
            <CardContent className="text-center" style={{paddingTop: 0}}>
                <Typography className={clsx({
                    "timeLeft": domainExpire.color !== "notfound",
                    "not_found": domainExpire.color === "notfound"
                })}>
                    {domainExpire.color === "notfound"
                        ? domainExpire.description
                        : <>{domainExpire.timeLeft}<Typography component="small"
                                                               style={{display: "block"}}>{t("global.day")}</Typography></>}
                </Typography>
                {domainExpire.color !== "notfound" && <p>{domainExpire.description}</p>}

            </CardContent>
        </Root>
    </Grid>)

}