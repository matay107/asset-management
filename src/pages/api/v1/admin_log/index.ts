import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {convertFindManyType, genConnection} from "@/lib/prisma";
import {Prisma} from '@prisma/client'
import {NextApiRequest} from "next";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING);
const repo = conn[DB_TABLE.ADMIN_LOG];

const getAllLog = async (req: NextApiRequest) => {
    let query: Prisma.AdminLogFindManyArgs = convertFindManyType(req);
    const rows = dbHelper.changeAdminLogResult(conn, await repo.findMany(query));
    const rowCount = await repo.count()
    const rowFilterCount = await repo.aggregate({where: query.where, _count: true})
    return {result: {rows, rowCount, rowFilterCount: rowFilterCount._count,}};
}

const addLog = async (req) => ({result: await apiHelper.addLogToDB(req.body)})

const apiFunc = {
    GET: getAllLog,
    POST: addLog
}
export default apiHelper.withSource(async (req, res) => await apiFunc[req.method](req, res), Object.keys(apiFunc))