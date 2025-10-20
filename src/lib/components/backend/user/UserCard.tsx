import {Card, CardActions, CardContent, Chip, Icon, styled, Typography} from "@mui/material"
import clsx from "clsx";
import ProjectAvatar from "@@components/backend/common/ProjectAvatar";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";
import React from "react";
import {alpha} from "@mui/material/styles";
import useTranslation from "next-translate/useTranslation";

import {useSaveUser} from "@@hooks/service/backstage/adminUserService";
import {AdminUser, PermissionProp} from "@@types/BaseCMSTypes";

const StyledCard = styled(Card)(({theme}) => ({

    "&.super_admin": {
        background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.3)} , ${alpha(theme.palette.primary.main, 0.3)},${alpha(theme.palette.secondary.main, 0.3)} )`,
    },
    "& .cardContent": {
        paddingTop: theme.spacing(5),
        textAlign: "center"
    },
    "& .cardAction": {
        display: "flex",
        justifyContent: "center",
    },
    "& .avatarWrapper": {
        display: "flex",
        justifyContent: "center",
        marginBottom: theme.spacing(1)
    },
    "& .chip": {
        marginTop: theme.spacing(2),
        minWidth: 180
    },

}));

type UserCardProp = {
    data: AdminUser,
    query: any,
    setState: (prevState) => void,
    permission: PermissionProp

}

export default function UserCard({data, query, setState, permission}: UserCardProp) {
    const {t} = useTranslation("backstage");
    const saveMutate = useSaveUser(data.id)
    const handleEnable = async () => saveMutate.mutate({
        enable: !data.enable
    }, {
        onSuccess: async () => {
            await query.refetch();
        }
    })


    const openForm = () => setState(prevState => ({...prevState, userFormData: {open: true, data}}))
    const openDeletePopup = () => setState(prevState => ({...prevState, popupDelete: {open: true, id: data.id}}))

    return <StyledCard className={clsx(data.role === "super_admin" && "super_admin")}>
        <CardContent className={"cardContent"}>
            <div className={"avatarWrapper"}>
                <ProjectAvatar src={data.imageUrl} size={"xl"}>
                    {data.name}
                </ProjectAvatar>
            </div>
            <Typography variant="h3" color="textSecondary" component="p">{data.name}</Typography>
            {data.role === "super_admin"
                ? <Chip className={"chip"} label={t("profile.super_admin")} color="primary"/>
                : <Chip className={"chip"} label={t("admin_user.main")} color="secondary"/>}
        </CardContent>
        <CardActions className={"cardAction"}>
            {permission.edit && <>
                <CustomIconButton btnRole="edit" onClick={openForm}>
                    <Icon>edit</Icon>
                </CustomIconButton>
                <CustomIconButton btnRole={data.enable ? "enable" : "disable"} onClick={handleEnable}>
                    <Icon>visibility</Icon>
                </CustomIconButton>
            </>}
            {permission.delete &&
                <CustomIconButton btnRole="delete" onClick={openDeletePopup}>
                    <Icon>delete</Icon></CustomIconButton>}
        </CardActions>
    </StyledCard>
}