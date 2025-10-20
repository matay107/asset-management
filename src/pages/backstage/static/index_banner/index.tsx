import React from "react";
import {BACKSTAGE_ROUTE, WEB_CONTENT} from "@@enum/ProjectEnum";
import WebContentPage from "@@components/backend/webcontent/WebContentPage";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import {WebContentSettingProp} from "@@types/RenderControlType";
import * as yup from "yup";
import Trans from "next-translate/Trans";


const typeId = WEB_CONTENT.index_banner;

const query = {where: {typeId}};

const webContentSetting: WebContentSettingProp = {

    detail: {
        field: {
            pic: {
                validate: yup.string()
                    .required("error_message.required"),
                fieldProp: {
                    type: "image",
                    label: <Trans i18nKey="backstage:static.field.pic"/>,
                    width: 1366,
                    height: 768,
                    required: true,
                }
            },
            picMobile: {
                validate: yup.string()
                    .required("error_message.required"),
                fieldProp: {
                    type: "image",
                    label: <Trans i18nKey="backstage:static.field.pic_mobile"/>,
                    width: 375,
                    height: 812,
                    required: true,
                }
            },
            videoLink: {
                fieldProp: {
                    label: <Trans i18nKey="backstage:static.field.video_link"/>,
                    multiline: true,
                    isIframe: true,
                }
            },
            actionLink: {
                fieldProp: {
                    label: <Trans i18nKey="backstage:static.field.action_link"/>,
                }
            },
            title: {
                validate: yup.string()
                    .required("error_message.required"),
                isLocale: true,
                fieldProp: {
                    label: <Trans i18nKey="backstage:static.field.title"/>,
                    required: true,
                }
            },
        }
    },
    publish_option: {},
    revision: {
        showOnlyHasParent: true,
    },
}

export default function Page() {
    return <BackstageLayout>
        <WebContentPage
            listQuery={query}
            typeId={typeId}
            route={BACKSTAGE_ROUTE.static.sub.index_banner}
            formSection={webContentSetting}
            permText="static.index_banner"
        />
    </BackstageLayout>
}
