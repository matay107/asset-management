import {STATIC, WEB_CONTENT} from "@@enum/ProjectEnum";
import getConfig from "next/config";
import {WebContent} from "@@types/BaseCMSTypes";


const {publicRuntimeConfig} = getConfig();

export const linkHelper = {
    findUrl
}

function findUrl(webContent: Partial<WebContent>, withBaseUrl = true) {
    let url = "";

    switch (webContent.typeId) {
        case STATIC.meta.index:
            url = "/";
            break;
        case STATIC.meta.news_list:
            url = "/news";
            break;
        case STATIC.content.about:
            url = "/about";
            break;
        case STATIC.content.contact:
            url = "/contact";
            break;
        case STATIC.content.terms:
            url = "/terms";
            break;
        case STATIC.content.opts_out:
            url = "/opt-out";
            break;
        case STATIC.content.privacy:
            url = "/privacy_policy";
            break;
        case STATIC.content.error:
            url = "/error";
            break;
        case WEB_CONTENT.news:
            url = `/news/${webContent.friendlyUrl}`;
            break;
        case WEB_CONTENT.demo_web_content:
            url = `/demo/${webContent.friendlyUrl}`;
            break;
    }
    return (withBaseUrl ? publicRuntimeConfig.WEBSITE_URL : "") + url;
}

