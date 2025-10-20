import {NextApiRequest} from "next";
import apiHelper from "@@helper/server/apiHelper";
import {saveAdminUser} from "@/pages/api/v1/admin_user";
import tokenHelper from "@@helper/server/tokenHelper";
import {genConnection} from "@/lib/prisma";
import {DB} from "@@enum/DBEnum";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING)

async function changePassword(req: NextApiRequest) {
    const data = req.body;
    const adminData = await tokenHelper.checkToken(req)
    return {result: dbHelper.changeAdminUserResult(conn, await saveAdminUser(data, adminData.adminUserId))}
}

const apiFunc = {
    PUT: changePassword
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)