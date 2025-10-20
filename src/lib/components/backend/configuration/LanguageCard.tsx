import {Card, CardActions, CardContent, Icon, styled, Typography} from "@mui/material"
import ProjectAvatar from "@@components/backend/common/ProjectAvatar";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";
import React from "react";
import useTranslation from "next-translate/useTranslation";
import {LanguagePageState} from "@/pages/backstage/configuration/language";
import {useSaveSetting} from "@@hooks/service/backstage/settingService";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import _ from "lodash";
import clsx from "clsx";
import {PermissionProp} from "@@types/BaseCMSTypes";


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

type LanguageCardProp = {
    locale: string,
    state: LanguagePageState,
    setState: (newState) => void,
    perm: PermissionProp
}

export default function LanguageCard({locale, state, setState, perm}: LanguageCardProp) {
    const {t} = useTranslation("backstage");
    const saveMutate = useSaveSetting();

    const handleEnable = async () => {
        let arr = state.enableLocale?.value.split(',').filter(v => !_.isEmpty(v)) || [];
        arr = arr.includes(locale) ? arr.filter(el => el !== locale) : [...arr, locale]

        const obj = {
            id: PROJECT_SETTING.ENABLE_LOCALE,
            value: arr.join(",")
        }

        await saveMutate.mutate([obj], {
            onSuccess: () => {
                setState(prevState => ({...prevState, enableLocale: obj}))
            }
        })

    }

    const handleSetDefault = async () => {
        const obj = {
            id: PROJECT_SETTING.DEFAULT_LOCALE,
            value: locale
        }
        await saveMutate.mutate([obj], {
            onSuccess: () => {
                setState(prevState => ({
                    ...prevState,
                    defaultLocale: obj
                }))
            }
        })

    }

    return <StyledCard className={clsx(state.enableLocale?.publish && state.defaultLocale?.publish && "publish")}>
        <CardContent className={"cardContent"}>
            <div className={"avatarWrapper"}>
                <ProjectAvatar size={"xl"}>{locale}</ProjectAvatar>
            </div>
            <br/>
            <Typography variant="h3" color="textSecondary" component="p">{t(`language.${locale}`)}</Typography>
        </CardContent>
        <CardActions className={"cardAction"}>
            {perm.edit && <CustomIconButton
                btnRole={state.enableLocale?.value?.indexOf(locale) !== -1 ? "enable" : "disable"}
                onClick={handleEnable}>
                <Icon>{state.enableLocale?.value?.indexOf(locale) !== -1 ? "visibility" : "visibility_off"}</Icon>
            </CustomIconButton>}
            {perm.edit && <CustomIconButton
                btnRole={state.defaultLocale?.value === locale ? "enable" : "disable"}
                onClick={handleSetDefault}>
                <Icon>flag</Icon>
            </CustomIconButton>}
        </CardActions>
    </StyledCard>
}