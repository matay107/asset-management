import React from "react";
import clsx from "clsx";
import {Card, CardActions, CardContent, Icon, styled, Typography} from "@mui/material"
import ProjectAvatar from "@@components/backend/common/ProjectAvatar";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";
import useTranslation from "next-translate/useTranslation";
import {usePreview} from "@@hooks/service/backstage/systemService";
import {PermissionProp} from "@@types/BaseCMSTypes";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()

const StyledCard = styled(Card)(({theme}) => ({
    "&.publish:before": {
        content: '""',
        width: 10,
        background: theme.palette.publish.main,
        display: "block",
        position: "absolute",
        top: 0,
        left: 0,
        bottom: 0
    },
    "& .cardContent": {
        paddingTop: theme.spacing(5),
        paddingBottom: 0,
        textAlign: "center"
    },
    "& .cardAction": {
        display: "flex",
        justifyContent: "center",
        paddingTop: theme.spacing(5),
        paddingBottom: theme.spacing(5),
    },
    "& .avatarWrapper": {
        display: "flex",
        justifyContent: "center",
        marginBottom: theme.spacing(5)
    },
}));

type StaticCardProp = {
    typeId: string,
    setState: (prevState) => void,
    perm: PermissionProp,
    query: any
}

export default function StaticCard({typeId, query, setState, perm}: StaticCardProp) {
    const {t} = useTranslation("backstage");
    const mutate = usePreview({typeId});
    const data = query.data?.result?.find(v => v.typeId === typeId) || null;
    const handleOpenForm = async () => {
        setState(prevState => ({
            ...prevState,
            contentForm: {open: true, id: data?.id || null},
            contentFormActiveTab: typeId.indexOf(".meta.") !== -1 ? "seo" : "detail",
            typeId: typeId
        }))
    }

    return <StyledCard className={clsx(data?.publish && "publish")}>
        <CardContent className={"cardContent"}>
            <div className={"avatarWrapper"}><ProjectAvatar size={"xl"}>{t(typeId)}</ProjectAvatar></div>
            <Typography variant="h3" color="textSecondary" className={"truncate"} component="p">{t(typeId)}</Typography>
        </CardContent>
        <CardActions className={"cardAction"}>
            <CustomIconButton btnRole="edit" onClick={handleOpenForm}><Icon>edit</Icon></CustomIconButton>
            {data && <CustomIconButton
                btnRole={"preview"}
                onClick={() => mutate.mutate({})}>
                <Icon>preview</Icon>
            </CustomIconButton>}
            {publicRuntimeConfig.HAS_PUBLISH && data?.publish === 0 && perm.publish &&
                <>

                    <CustomIconButton
                        btnRole={"publish"}
                        onClick={() => setState(prevState => ({
                            ...prevState,
                            publishPopup: {open: true, id: data?.id || null}
                        }))}>
                        <Icon>publish</Icon>
                    </CustomIconButton></>}
        </CardActions>
    </StyledCard>
}