import apiHelper from "@@helper/server/apiHelper";
import {getAllSitemapType} from "@@enum/ProjectEnum";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING)
const repo = conn[DB_TABLE.WEB_CONTENT];

async function getAllWebContent() {
    const allTypeId = getAllSitemapType();
    return {result: dbHelper.changeWebContentResult(conn, await repo.findMany({where: {typeId: {in: allTypeId}}}))};
}

const apiFunc = {
    GET: getAllWebContent,
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))