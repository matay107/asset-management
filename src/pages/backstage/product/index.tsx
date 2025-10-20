import React, { useEffect, useState } from "react";
import { BACKSTAGE_ROUTE, WEB_CONTENT } from "@@enum/ProjectEnum";

import ProductPage from "@@components/backend/product/ProductPage";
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
import {
    useGetAllProduct
} from "@@hooks/service/backstage/productService";
import {
    useGetAllProductCat
} from "@@hooks/service/backstage/productCatService";
import { productFormConfig } from "@@components/backend/product/config/productFormConfig";

const { publicRuntimeConfig } = getConfig()
const typeId = WEB_CONTENT.demo_web_content;

const query = {
    // where: { typeId },
    orderBy: {
        id: "desc"
    },
};



const webContentSetting: any = {
    detail: {
        field: productFormConfig
    },
    // seo: {
    //     friendlyUrl: "/product/"
    // },
    // gallery: {
    //     showOnlyHasParent: true,
    //     component: CustomGallery,
    //     componentProps: {
    //         typeId: WEB_CONTENT.demo_web_content,
    //         width: 800,
    //         height: 300
    //     }
    // },
    publish_option: {},
    // revision: {
    //     showOnlyHasParent: true,
    // }

}

const genColumns = (locale, categoryData): CustomGridColumnProps[] => {

    let tmpColumn = [
        {
            field: 'name',
            headerName: 'Name',
            align: "flex-start",
            renderCell: (rowData) => {
                return rowData?.name || ''
            }
        },
        {
            field: 'price',
            headerName: 'Price',
            align: "flex-start",
            renderCell: (rowData) => {
                return rowData?.price || ''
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
    const categoryQuery = useGetAllProductCat();
    const productQuery = useGetAllProduct();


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
        {columns && formSection && <ProductPage
            listQuery={query}
            typeId={typeId}
            dataGridOption={{
                columns,
            }}
            formSection={formSection}
            route={BACKSTAGE_ROUTE.product}
            permText="demo.demo_web_content"
        />}
    </BackstageLayout>
}