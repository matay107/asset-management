import React from "react";
import {SocialIconProps} from "react-social-icons";
import {
    AdminLog as BaseAdminLog,
    AdminUser as BaseAdminUser,
    Gallery as BaseGallery,
    Prisma,
    RevisionLog as BaseRevisionLog,
    Setting as BaseSetting,
    Translate as BaseTranslate,
    WebContent as BaseWebContent
} from "@prisma/client";

export type ApiResponseStatusProp = "error" | "success" | "info";


export type ApiResponseProp<T = any> = {
    status?: ApiResponseStatusProp;
    result?: T;
    message?: string[];
    debug?: any;
};

export type MethodProp = "GET" | "DELETE" | "POST" | "PUT" | "PATCH";

export type SocialLoginProp = {
    provider: string;
    appId: string;
    onLoginSuccess: (result: ApiResponseProp) => void;
    onLoginFail?: (result: ApiResponseProp) => void;
    children?: React.ReactNode;
} & SocialIconProps;

export type SidebarProp = {
    url: string;
    icon: string;
    group: string;
    title: string;
    hidden: boolean;
    permission: string[],
    sub: { [index: string]: Partial<SidebarProp> };
};

export type PermissionProp = {
    edit: boolean; delete: boolean; publish: boolean
}

export type OgImageProp = {
    url: string,
    width: number,
    height: number,

} | null

export type ButtonRoleProp = {
    btnRole?: "edit" | "enable" | "disable" | "delete" | "publish" | "preview" | "restore"
}


export type overAllCheckResponseProp = {
    checking: {
        nodeVersion: boolean,
        apiConnection: boolean,
        dbStaging: boolean,
        dbLive?: boolean,
        resourceFolder?: boolean,
        tempFolder?: boolean
    },
    mailSupport?: boolean,
    socialLogin?: { [index: string]: string }
}


export type FileProp = {
    name: string,
    url: string,
    ext: string,
    type: "file" | "folder",
    size?: string,
    ctime?: Date,
    birthtime?: Date,
    preview?: string,
    public_id?: string,
    imageProp?: {
        height: number
        orientation: number
        type: string
        width: number
    }
}


type WebContentGeneralLocaleProp = {
    title: string
    content: string
}

export type WebContentPageLocaleProp = {
    pageTitle: string;
    pageKeyword: string;
    pageDescription: string;
    ogTitle: string;
    ogDescription: string
} & WebContentGeneralLocaleProp


export type AdminLog = Omit<BaseAdminLog, 'data'> & {
    data: Prisma.JsonValue
}

export type AdminUser = Omit<BaseAdminUser, 'role'> & {
    role: Prisma.JsonValue
}

export type Gallery = Omit<BaseGallery, 'alt'> & {
    alt: Prisma.JsonValue
}

export type RevisionLog = Omit<BaseRevisionLog, 'data'> & {
    data: Prisma.JsonValue
}

export type WebContent = Omit<BaseWebContent, 'locales'> & {
    locales: { [index: string]: WebContentPageLocaleProp },
}

export type Translate = Omit<BaseTranslate, 'text'> & {
    text: Prisma.JsonValue
}


export type Setting = BaseSetting