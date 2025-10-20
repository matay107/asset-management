import {GetStaticPropsContext} from "next";
import i18n from "@@root/i18n";
import _ from "lodash";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {unflatten} from 'flat';
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import path from "path";
import fs from "fs";
import isImage from "is-image";
import sizeOf from "image-size";
import getConfig from "next/config";
import {OgImageProp} from "@@types/BaseCMSTypes";
import dbHelper from "@@helper/server/dbHelper";


const {publicRuntimeConfig, serverRuntimeConfig} = getConfig()

export const layoutHelper = {
    getLayoutData,
    getOgImage
}

export type layoutDataProp = {
    trans: any,
    context: any,
    setting: any,
}

async function getTranslationByLanguage({locale, preview}: GetStaticPropsContext) {

    let arrLang = [import(`@/locales/${i18n.defaultLocale}/common.json`)];

    if (locale !== i18n.defaultLocale) {
        arrLang.push(import(`@/locales/${locale}/common.json`))
    }
    const temp = await Promise.all(arrLang)
    const translation = temp.reduce((obj, v) => {
        return _.merge(obj, v);
    }, {})

    delete translation.default;
    const conn = genConnection(!publicRuntimeConfig.HAS_PUBLISH ? DB.STAGING : (preview ? DB.STAGING : DB.LIVE));

    const dbTranslate = dbHelper.changeTranslateResult(conn, await conn[DB_TABLE.TRANSLATE].findMany());
    const fromDB = dbTranslate.reduce((obj, v) => {
        if (v.text[locale]) {
            return {...obj, [v.key]: v.text[locale]}
        } else {
            return obj;
        }
    }, {});

    return _.merge({}, translation, unflatten(fromDB))
}

async function getLayoutData(context): Promise<layoutDataProp> {

    const conn = genConnection(!publicRuntimeConfig.HAS_PUBLISH ? DB.STAGING : (context.preview ? DB.STAGING : DB.LIVE));
    const settingResult = await conn[DB_TABLE.SETTING].findMany({
        where: {
            id: {
                in: [
                    PROJECT_SETTING.DEFAULT_LOCALE,
                    PROJECT_SETTING.ENABLE_LOCALE,
                    PROJECT_SETTING.MAINTENANCE_MODE,
                    PROJECT_SETTING.GTM_ID,
                    PROJECT_SETTING.RECAPTCHA_SITE_KEY,
                    PROJECT_SETTING.REVALIDATE,
                ]
            }
        }
    });

    const setting = settingResult.reduce((obj, v) => {
        switch (v.id) {
            case PROJECT_SETTING.REVALIDATE:
                return {...obj, [v.id]: _.isEmpty(v.value) ? 1 : parseInt(v.value)}
            default:
                return {...obj, [v.id]: v.value}
        }
    }, {});

    const {req, res, ...rawContext} = context

    return {
        trans: await getTranslationByLanguage(context),
        context: rawContext,
        setting,
    }

}

function getOgImage(url = '/uploads/asset/og_image.jpg'): OgImageProp {

    if (publicRuntimeConfig.RESOURCE_PROVIDER === "cloudinary") {
        return {url, width: 800, height: 800}
    }

    if (publicRuntimeConfig.RESOURCE_PROVIDER === "server") {
        const fullPath = path.join(serverRuntimeConfig.PROJECT_ROOT, url || '');
        if (fs.existsSync(fullPath) && isImage(fullPath)) {
            return {
                url: `${publicRuntimeConfig.WEBSITE_URL}${url}`,
                ...sizeOf(fullPath)
            }
        }

    }


    return null;

}