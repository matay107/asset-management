import apiHelper from "@@helper/server/apiHelper";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {unflatten} from 'flat';
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()

async function getUnPublish() {
    if (!publicRuntimeConfig.HAS_PUBLISH) {
        return {result: {}};
    }
    const conn = genConnection(DB.STAGING);
    const repo = conn[DB_TABLE.WEB_CONTENT];


    const resultWebContent = await repo.findMany().groupBy({
        by: ["typeId"], where: {publish: false}, _count: {publish: true}
    });
    let result = {
        "configuration.setting": await conn[DB_TABLE.SETTING].count({
            where: {publish: 0, NOT: {id: {startsWith: "language"}}}
        }),
        "configuration.language": await conn[DB_TABLE.SETTING].count({
            where: {publish: 0, id: {startsWith: "language"}}
        }),
        "configuration.translate": await conn[DB_TABLE.TRANSLATE].count({where: {publish: 0}})
    }

    resultWebContent.map(v => result = {...result, [v.typeId]: v._count.publish})
    return {result: unflatten(result)};
}

const apiFunc = {
    GET: getUnPublish
}
export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)