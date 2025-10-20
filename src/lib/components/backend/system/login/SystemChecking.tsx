import {CircularProgress, Icon, Table, TableBody, TableCell, TableRow, Typography} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import React, {useEffect} from "react";
import {useOverAllCheck} from "@@hooks/service/backstage/systemService";

export default function SystemChecking({setState}: { setState: (prevState) => void }) {
    const {t} = useTranslation("backstage");
    const query = useOverAllCheck()

    useEffect(() => {
        if (query.status === "success") {
            if (Object.values(query.data.result.checking).every((v) => v === true)) {
                setTimeout(() => {
                    setState(prevState => ({
                        ...prevState,
                        showControl: "LoginForm",
                        mailSupport: query.data.result.mailSupport,
                        socialLogin: query.data.result.socialLogin
                    }))
                }, 1000)
            }
        }
    }, [query.status, query.data]);

    return (<Table>
            <TableBody>
                {Object.entries(query.data.result.checking).map(([k, v], i) => (
                    <TableRow key={i}>
                        <TableCell component="th" scope="row">
                            <Typography
                                color={v ? "inherit" : "error"}>{t("system_checking." + k)}</Typography>
                        </TableCell>
                        <TableCell align="center">{query.isFetching ? (
                            <CircularProgress/>) : v ? (<Icon color="primary">done</Icon>) : (
                            <Icon color="error">clear</Icon>)}
                        </TableCell>
                    </TableRow>))}
            </TableBody>
        </Table>
    );
}
