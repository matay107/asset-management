import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {genConnection} from "@/lib/prisma";
import {NextApiRequest} from "next";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING);
const repo = conn[DB_TABLE.ADMIN_LOG];

async function getAdminLogById(req: NextApiRequest) {
    const {id} = req.query;
    let result = await repo.findUnique({where: {id: Number(id)}})
    return {result: dbHelper.changeAdminLogResult(conn, result)}
}

const apiFunc = {
    GET: getAdminLogById,
}

export default apiHelper.withSource(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))