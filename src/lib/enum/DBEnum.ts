export enum DB {
    STAGING = "default",
    LIVE = "live",
}

export enum DB_TABLE {
    ADMIN_LOG = "AdminLog",
    ADMIN_USER = "AdminUser",
    GALLERY = "Gallery",
    SETTING = "Setting",
    TRANSLATE = "Translate",
    WEB_CONTENT = "WebContent",
    PRODUCT_CAT = "ProductCat",
    PRODUCT = "Product",
    REVISION_LOG = "RevisionLog",
}

export const DB_IS_PUBLISH = {
    enable: 1,
    OR: [
        {startDate: {lt: new Date()}, endDate: {gte: new Date()}},
        {startDate: null, endDate: {gte: new Date()}},
        {startDate: {lt: new Date()}, endDate: null},
        {startDate: null, endDate: null},
    ]
}