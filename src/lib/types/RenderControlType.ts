import {AnySchema} from "yup";
import React from "react";
import {RenderControlProp} from "@@components/backend/common/form/RenderControl";
import {WebContent, WebContentPageLocaleProp} from "@@types/BaseCMSTypes";


export type ControlConfigType = {
    isLocale?: boolean,
    fieldProp?: RenderControlProp,
    validate?: AnySchema
}


export type WebContentAdditionalSettingProp = {
    [index: string]: {
        title?: React.ReactNode,
        showOnlyHasParent?: boolean,
        component: React.ReactNode,
        componentProps?: any
    }
}

export type WebContentSettingProp = {
    detail?: {
        field: {
            [Property in keyof (WebContent & WebContentPageLocaleProp)]?: ControlConfigType
        },
        hidden?: boolean
    },
    seo?: {
        friendlyUrl?: string,
        hidden?: boolean
    },
    publish_option?: {
        showOnlyHasParent?: boolean,
        hidden?: boolean
    },
    revision?: {
        showOnlyHasParent?: boolean,
        hidden?: boolean
    }
} | WebContentAdditionalSettingProp;

export type Product = {
    id: number;
    name?: string;
    price?: number;
    catId?: number;
    locales?: any; // Json type from Prisma
    publish?: boolean;
    createdAt: Date;
    updatedAt: Date;
}





