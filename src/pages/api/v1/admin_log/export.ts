import {NextApiRequest} from "next";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {convertFindManyType, genConnection} from "@/lib/prisma";
import {Prisma} from '@prisma/client'
import apiHelper from "@@helper/server/apiHelper";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING);
const repo = conn[DB_TABLE.ADMIN_LOG];

async function getAllLog(req: NextApiRequest) {
    let query = convertFindManyType(req.body) as Prisma.AdminLogFindManyArgs;
    const result = await repo.findMany(query);
    return {result: dbHelper.changeAdminLogResult(conn, result)}
}

const apiFunc = {
    POST: getAllLog,
}
export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))
