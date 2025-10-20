import classes from "@/lib/styles/Home.module.scss"
import MainLayout from "@@components/front/layout/MainLayout";
import { STATIC } from "@@enum/ProjectEnum";
import PageTitle from "@@components/backend/common/page/PageTitle";
import Link from "next/link";
import { genConnection } from "@/lib/prisma";
import { DB, DB_TABLE } from "@@enum/DBEnum";
import { layoutHelper } from "@@helper/server/layoutHelper";
import getConfig from "next/config";

const { publicRuntimeConfig } = getConfig()
export default function Page({ layoutData, content, ogImage }) {
    return <MainLayout layoutData={layoutData}>
        <PageTitle content={content} locale={layoutData.context.locale} trans={layoutData.trans} ogImage={ogImage} />
        <div className={classes.main}>
            <section>
                <div className={classes.content}>
                    <h1>{layoutData.trans.under_construction_text}</h1>
                    <h2>{layoutData.trans.under_construction_name}</h2>
                    <Link href={"/about"}>to about</Link>
                </div>
            </section>
            <h3 className={classes.h3}>{publicRuntimeConfig.DOMAIN}</h3>
        </div>
    </MainLayout>
}

export async function getServerSideProps(context) {
    const layoutData = await layoutHelper.getLayoutData(context)
    const conn = await genConnection(publicRuntimeConfig.HAS_PUBLISH ? (context.preview ? DB.STAGING : DB.LIVE) : DB.STAGING);
    const content = await conn[DB_TABLE.WEB_CONTENT].findFirst({
        where: { typeId: STATIC.meta.index },
    });

    return {
        props: {
            layoutData,
            content: JSON.parse(JSON.stringify(content)),
            ogImage: layoutHelper.getOgImage(content?.ogImage)
        }
    };
}