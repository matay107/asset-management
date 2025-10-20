import React, { useEffect, useState } from "react";
import { BACKSTAGE_ROUTE, WEB_CONTENT } from "@@enum/ProjectEnum";

import WebContentPage from "@@components/backend/webcontent/WebContentPage";
import Lorem from "@/lib/components/backend/webcontent/Lorem";
import { useGetAllWebContent } from "@@hooks/service/backstage/webContentService";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import { WebContentSettingProp } from "@@types/RenderControlType";
import _ from "lodash";
import Trans from "next-translate/Trans";
import * as yup from "yup";
import { CustomGridColumnProps } from "@@components/backend/common/CustomDataGrid/type";
import { Icon } from "@mui/material";
import { useRouter } from "next/router";
import CustomGallery from "@@components/backend/common/gallery/CustomGallery";
import getConfig from "next/config";

const { publicRuntimeConfig } = getConfig()
const typeId = WEB_CONTENT.news;

const query = {
    where: { typeId },
    orderBy: {
        sOrder: "asc"
    },
};

function TestPage(props) {
    return <pre>{JSON.stringify(props, null, 2)}</pre>;
}

const webContentSetting: WebContentSettingProp = {
    detail: {
        field: {
            pic: {
                validate: yup.string()
                    .required("error_message.required"),
                fieldProp: {
                    type: "image",
                    label: <Trans i18nKey="backstage:static.field.pic" />,
                    width: 400,
                    height: 200,
                    required: true,
                }
            },
            videoLink: {
                fieldProp: {
                    label: <Trans i18nKey="backstage:static.field.video_link" />,
                    multiline: true,
                    isIframe: true,
                }
            },
            catId: {
                validate: yup.string()
                    .required("error_message.required"),
                fieldProp: {
                    type: "select",
                    label: <Trans i18nKey="backstage:static.field.category" />,
                    required: true,
                }
            },
            title: {
                isLocale: true,
                validate: yup.string()
                    .required("error_message.required"),
                fieldProp: {
                    label: <Trans i18nKey="backstage:static.field.title" />,
                    required: true,
                }
            },
            content: {
                isLocale: true,
                validate: yup.string()
                    .required("error_message.required"),
                fieldProp: {
                    label: <Trans i18nKey="backstage:static.field.content" />,
                    type: "editor",
                    required: true,
                    counter: true
                }
            },
        }
    },
    seo: {
        friendlyUrl: "/news/"
    },
    gallery: {
        showOnlyHasParent: true,
        component: CustomGallery as any,
        componentProps: {
            typeId: WEB_CONTENT.news,
            width: 800,
            height: 300
        }
    },
    publish_option: {},
    revision: {
        showOnlyHasParent: true,
    },
    debug: {
        title: "global.debug",
        component: TestPage as any,
    }

}

const genColumns = (locale, categoryData): CustomGridColumnProps[] => {
    let tmpColumn = [
        {
            field: 'title',
            headerName: 'static.field.title',
            align: "flex-start",
            renderCell: (rowData) => {
                return rowData.locales?.[locale]?.title || ''
            }
        },
        {
            field: 'catId',
            headerName: 'static.field.category',
            lookup: categoryData.map(v => ({
                value: v?.id,
                text: v?.locales[locale]?.title
            })),
            renderCell: (rowData) => {
                return categoryData.find(v => v.id === rowData.catId)?.locales?.[locale]?.title || ''
            }
        },
        {
            field: 'enable',
            type: "boolean",
            headerName: 'global.enable',
            format: (rowData) => {
                return <Icon>{rowData.enable ? 'visibility' : 'visibility_off'}</Icon>
            }
        }
    ]

    if (publicRuntimeConfig.HAS_PUBLISH) {
        tmpColumn = [...tmpColumn, {
            field: 'publish',
            type: "boolean",
            headerName: 'global.publish',
            format: (rowData) => {
                return <Icon>{rowData.publish ? 'check' : 'unpublished'}</Icon>
            }
        }]
    }
    return tmpColumn;
}

export default function Page() {
    const [formSection, setFormSection] = useState<WebContentSettingProp>(null)
    const [columns, setColumns] = useState<CustomGridColumnProps[]>(null)
    const { locale } = useRouter();
    const categoryQuery = useGetAllWebContent({ where: { typeId: WEB_CONTENT.demo_category } });

    useEffect(() => {
        if (categoryQuery.status === "success") {
            setFormSection(_.merge({}, webContentSetting, {
                detail: {
                    field: {
                        catId: {
                            fieldProp: {
                                options: categoryQuery.data.result.map(v => ({
                                    value: v.id,
                                    title: v.locales[locale].title
                                }))
                            }
                        }
                    }
                }
            }));
            setColumns(genColumns(locale, categoryQuery.data.result))

        }
    }, [categoryQuery.status, categoryQuery.data]);
    return <BackstageLayout>
        {columns && formSection && <WebContentPage
            listQuery={query}
            typeId={typeId}
            dataGridOption={{
                columns,
            }}
            formSection={formSection}
            route={BACKSTAGE_ROUTE.demo}
            permText="demo.demo_web_content"
        />}
    </BackstageLayout>
}