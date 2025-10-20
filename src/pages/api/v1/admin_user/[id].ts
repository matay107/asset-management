import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {removeAdminUserColumn, saveAdminUser} from "@/pages/api/v1/admin_user";
import {genConnection} from "@/lib/prisma";
import {NextApiRequest} from "next";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING);
const repo = conn[DB_TABLE.ADMIN_USER];

async function getUserById(req: NextApiRequest) {
    const {id} = req.query;
    return {result: dbHelper.changeAdminUserResult(conn, removeAdminUserColumn(await repo.findUnique({where: {id: Number(id)}})))}
}

async function updateUser(req: NextApiRequest) {
    const {id} = req.query;
    const data = req.body;
    return {result: dbHelper.changeAdminUserResult(conn, await saveAdminUser(data, Number(id)))}
}

async function deleteUserById(req: NextApiRequest) {
    const {id} = req.query;
    const condition = {where: {id: Number(id)}};
    const result = dbHelper.changeAdminUserResult(conn, removeAdminUserColumn(await repo.findUnique(condition)));
    await repo.delete(condition);
    return {result};
}

const apiFunc = {
    GET: getUserById,
    PUT: updateUser,
    DELETE: deleteUserById
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)