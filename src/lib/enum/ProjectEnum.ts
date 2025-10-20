import {SidebarProp} from "@@types/BaseCMSTypes";

export const BACKSTAGE_ROOT_URL = "/backstage";

export const DATE_FORMAT = {
    SHORT_DATE: 'DD/MM/YYYY',
    SHORT_DATE_TIME: 'DD/MM/YYYY HH:mm:ss',
    SHORT_LOG_DATE: 'YYYY-MM-DD',
    LONG_DATE: 'DD MMMM YYYY',
    LONG_DATE_TIME: 'DD MMMM YYYY HH:mm:ss',
    FILE_NAME_DATE_TIME: 'YYYY-MM-DD-HH-mm-ss',
    LOG_DATE: 'YYYY-MM-DD HH:mm:ss'
};


export const ROLE = {
    SUPER_ADMIN: "super_admin",
};

export const PROJECT_SETTING = {
    /* General */
    DOMAIN_EXPIRE: "general.domain_expire",
    IP_WHITE_LIST: "general.ip_white_list",
    MAINTENANCE_MODE: "general.maintenance_mode",
    PASSWORD_EXPIRE: "general.password_expire",
    REVALIDATE: "general.revalidate",
    GTM_ID: "general.gtm_id",
    RECAPTCHA_SITE_KEY: "general.recaptcha_site_key",
    RECAPTCHA_SECRET_KEY: "general.recaptcha_secret_key",

    /* Language */
    DEFAULT_LOCALE: "language.default_locale",
    ENABLE_LOCALE: "language.enable_locale",
    /* Email */
    NO_REPLY_EMAIL: "email.no_reply_email",
    NO_REPLY_EMAIL_NAME: "email.no_reply_email_name",

    MAIL_HOST: "email.smtp_host",
    MAIL_PORT: "email.smtp_port",
    MAIL_USER: "email.smtp_user",
    MAIL_PASSWORD: "email.smtp_password",

    /* Social */
    FACEBOOK_APP_ID: "social.facebook_app_id",
    FACEBOOK_APP_SECRET: "social.facebook_app_secret",
    GOOGLE_CLIENT_ID: "social.google_client_id",
    GOOGLE_CLIENT_SECRET: "social.google_client_secret",

    /* Cloudinary */
    CLOUDINARY_CLOUD_NAME: "cloudinary.cloud_name",
    CLOUDINARY_API_KEY: "cloudinary.api_key",
    CLOUDINARY_API_SECRET: "cloudinary.api_secret",
    CLOUDINARY_UPLOAD_PRESET: "cloudinary.upload_preset",

};


export const STORAGE = {
    MEMBER_DATA: "member_data",
    LOCK_TIME: "lock_time",
    LANGUAGE_SUPPORT: "language_support",
    THEME_MODE: 'theme_mode',
    CONSENT: 'consent',
};

export const BACKSTAGE_ROUTE: { [index: string]: Partial<SidebarProp> } = {
    /* no group */
    login: {
        url: `${BACKSTAGE_ROOT_URL}`,
    },
    resetPassword: {
        url: `${BACKSTAGE_ROOT_URL}/reset-password`,
    },
    /* profile */
    checklist: {
        url: `${BACKSTAGE_ROOT_URL}/checklist`,
        icon: "checklist",
        group: "profile",
        title: "system_checking.checklist",
    },
    logout: {
        url: `${BACKSTAGE_ROOT_URL}/logout`,
        icon: "exit_to_app",
        group: "profile",
        title: "profile.logout",
    },
    /* main menu */

    dashboard: {
        title: "dashboard.main",
        url: `${BACKSTAGE_ROOT_URL}/dashboard`,
        icon: "dashboard",
        group: "main",
    },
    configuration: {
        title: "configuration.main",
        icon: "build",
        group: "main",
        sub: {
            setting: {
                title: "configuration.setting.main",
                url: `${BACKSTAGE_ROOT_URL}/configuration/setting`,
                icon: "settings",
                permission: ["edit", "publish"]
            },
            language: {
                title: "configuration.language",
                url: `${BACKSTAGE_ROOT_URL}/configuration/language`,
                icon: "language",
                permission: ["edit", "publish"]
            },
            translate: {
                title: "configuration.translate.main",
                url: `${BACKSTAGE_ROOT_URL}/configuration/translate`,
                icon: "translate",
                permission: ["edit", "publish"]
            }
        },
    },
    user: {
        title: "admin_user.main",
        icon: "people",
        group: "main",
        sub: {
            management: {
                title: "admin_user.management",
                url: `${BACKSTAGE_ROOT_URL}/user/`,
                icon: "group_add",
                permission: ["edit", "delete"]
            },
            log: {
                title: "admin_user.log.main",
                url: `${BACKSTAGE_ROOT_URL}/user/log`,
                icon: "library_books",
                permission: ["edit"]
            }
        },
    },
    static: {
        title: "static.main",
        icon: "web",
        group: "main",
        sub: {
            content: {
                title: "static.main",
                url: `${BACKSTAGE_ROOT_URL}/static`,
                icon: "article",
                permission: ["edit", "publish"]
            },
            file_manager: {
                title: "static.file_manager",
                url: `${BACKSTAGE_ROOT_URL}/static/file_manager`,
                icon: "attach_file",
                permission: ["edit", "delete"]
            },
            seo: {
                title: "static.type.seo",
                url: `${BACKSTAGE_ROOT_URL}/static/seo`,
                icon: "trending_up",
                permission: ["edit", "publish"]

            },
            event_popup: {
                title: "project:event_popup",
                url: `${BACKSTAGE_ROOT_URL}/static/event_popup`,
                icon: "batch_prediction",
                permission: ["edit", "delete", "publish"]
            },
            index_banner: {
                title: "project:index_banner",
                url: `${BACKSTAGE_ROOT_URL}/static/index_banner`,
                icon: "panorama",
                permission: ["edit", "delete", "publish"]
            }
        }
    },
    demo: {
        title: "demo_web_content.main",
        icon: "airplanemode_active",
        group: "main",
        sub: {
            demo_web_content: {
                title: "demo_web_content.main",
                url: `${BACKSTAGE_ROOT_URL}/demo_web_content`,
                icon: "airplanemode_active",
                permission: ["edit", "delete", "publish"],
            },
            demo_category: {
                title: "demo_web_content.category",
                url: `${BACKSTAGE_ROOT_URL}/demo_web_content/category`,
                icon: "article",
                permission: ["edit", "delete", "publish"],
            }
        }
    },
   
    product: {
        title: "product.main",
        icon: "inventory",
        group: "main",
        sub: {
            list: {
                title: "product.list",
                url: `${BACKSTAGE_ROOT_URL}/product`,
                icon: "inventory_2",
                permission: ["edit", "delete", "publish"]
            },
            category: {
                title: "product.category",
                url: `${BACKSTAGE_ROOT_URL}/product/category`,
                icon: "category",
                permission: ["edit", "delete", "publish"]
            },
            gallery: {
                title: "product.gallery",
                url: `${BACKSTAGE_ROOT_URL}/product/gallery`,
                icon: "photo_library",  
                permission: ["edit", "delete", "publish"]
            },
        }
    },
    testing: {
        title: "testing.main",
        icon: "science",
        group: "main",
        sub: {
            email: {
                title: "testing.email",
                url: `${BACKSTAGE_ROOT_URL}/testing/email`,
                icon: "send",
                permission: ["edit"],
            }
        }
    }
};

export const PRODUCT_TYPES = {
    product: "PRODUCT"
};

export const STATIC = {
    content: {
        about: "static.content.about",
        contact: "static.content.contact",
        privacy: "static.content.privacy",
        opts_out: "static.content.opts_out",
        terms: "static.content.terms",
        error: "static.content.error",
    },
    meta: {
        index: "static.meta.index",
        news_list: "static.meta.news_list"
    },
    // email: {
    //     forgot: "static.email.forgot"
    // }
}

export const WEB_CONTENT = {
    demo_web_content: "demo.demo_web_content",
    demo_category: "demo.demo_category",
    event_popup: "static.event_popup",
    index_banner: "static.index_banner",
    social_media: "static.social_media",
    news: "news.news",
    news_category: "news.news_category",
}

export function getAllSitemapType() {
    return [...Object.values(STATIC.content), ...Object.values(STATIC.meta), WEB_CONTENT.demo_web_content];
}