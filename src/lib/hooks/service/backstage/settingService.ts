import {Prisma} from "@prisma/client";
import qs from "qs";
import {useGetAPI, useMutateAPI} from "@@hooks/useCallAPI";
import {useOverAllCheck} from "@@hooks/service/backstage/systemService";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import useTranslation from "next-translate/useTranslation";
import {useEffect, useState} from "react";
import getConfig from "next/config";
import {Setting} from "@@types/BaseCMSTypes";

const apiUrl = "/api/v1/setting"
const {publicRuntimeConfig} = getConfig()

export function useGetAllSetting(param: Prisma.SettingFindManyArgs = null) {

    return useGetAPI<Partial<Setting>[]>({
        url: `${apiUrl}${param ? `?${qs.stringify(param)}` : ""}`,
        showStatus: false,
    });
}

export function useSaveSetting() {
    return useMutateAPI<Partial<Setting>[]>({
        url: apiUrl,
        refreshUnPublish: true
    })
}


export function usePublishSetting() {
    return useMutateAPI<string[]>({
        url: apiUrl,
        method: "PATCH",
        refreshUnPublish: true
    })
}


export function useGetSettingField() {

    const [field, setField] = useState({});

    const {status, data} = useOverAllCheck()
    const {t} = useTranslation("backstage");
    let generalSettingField = {
        [PROJECT_SETTING.MAINTENANCE_MODE]: {
            fieldProp: {
                type: "select",
                options: [{title: t('global.yes'), value: "yes"},]
            },
        },
        [PROJECT_SETTING.PASSWORD_EXPIRE]: {
            fieldProp: {
                type: "select",
                options: [{title: t('global.yes'), value: "yes"},]
            },
        },
        [PROJECT_SETTING.REVALIDATE]: {fieldProp: {type: "number"}},
        [PROJECT_SETTING.DOMAIN_EXPIRE]: {fieldProp: {type: "datetime"},},
        [PROJECT_SETTING.IP_WHITE_LIST]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.GTM_ID]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.RECAPTCHA_SITE_KEY]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.RECAPTCHA_SECRET_KEY]: {fieldProp: {type: "text"}},
        ["general.test"]: {fieldProp: {type: "text"}},


        [PROJECT_SETTING.RECAPTCHA_SITE_KEY]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.RECAPTCHA_SECRET_KEY]: {fieldProp: {type: "text"}},

        [PROJECT_SETTING.FACEBOOK_APP_ID]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.FACEBOOK_APP_SECRET]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.GOOGLE_CLIENT_ID]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.GOOGLE_CLIENT_SECRET]: {fieldProp: {type: "text"}},


        [PROJECT_SETTING.NO_REPLY_EMAIL]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.NO_REPLY_EMAIL_NAME]: {fieldProp: {type: "text"}},

        [PROJECT_SETTING.MAIL_HOST]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.MAIL_PORT]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.MAIL_USER]: {fieldProp: {type: "text"}},
        [PROJECT_SETTING.MAIL_PASSWORD]: {fieldProp: {type: "text"}},
    }

    switch (publicRuntimeConfig.RESOURCE_PROVIDER) {
        case "cloudinary":
            generalSettingField = {
                ...generalSettingField,
                [PROJECT_SETTING.CLOUDINARY_CLOUD_NAME]: {fieldProp: {type: "text"}},
                [PROJECT_SETTING.CLOUDINARY_API_KEY]: {fieldProp: {type: "text"}},
                [PROJECT_SETTING.CLOUDINARY_API_SECRET]: {fieldProp: {type: "text"}},
                [PROJECT_SETTING.CLOUDINARY_UPLOAD_PRESET]: {fieldProp: {type: "text"}},
            }
            break;
        default :
            break;
    }

    useEffect(() => {
        if (status === "success") {
            setField(generalSettingField)
        }
    }, [status, data])

    return field

}