import {OgImageProp, WebContent} from "@@types/BaseCMSTypes";
import Head from "next/head";
import {fileHelper} from "@@helper/client/fileHelper";

type Prop = {
    content: WebContent | null,
    locale: string,
    trans: { [index: string]: string },
    ogImage: OgImageProp
}

export default function PageTitle({content, locale, trans, ogImage}: Prop) {
    const currentLocale = content?.locales[locale];

    return <Head>
        <title>{currentLocale?.pageTitle || trans.default_page_title}</title>
        <meta name="keywords" content={currentLocale?.pageKeyword || trans.default_page_keyword}/>
        <meta name="description" content={currentLocale?.pageDescription || trans.default_page_description}/>
        <meta property="og:title"
              content={currentLocale?.ogTitle || currentLocale?.pageTitle || trans.default_og_title}/>
        <meta property="og:description"
              content={currentLocale?.ogDescription || currentLocale?.pageDescription || trans.default_og_description}/>
        {ogImage && <>
            <meta property="og:image" content={ogImage.url}/>
            <meta property="og:image:type" content={`image/${fileHelper.getExt(ogImage.url)}`}/>
            <meta property="og:image:width" content={String(ogImage.width)}/>
            <meta property="og:image:height" content={String(ogImage.height)}/>
        </>}
    </Head>
}