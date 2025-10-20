import {NextApiRequest} from "next";
import apiHelper from "@@helper/server/apiHelper";
import tokenHelper from "@@helper/server/tokenHelper";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import moment from "moment";
import {ApiException} from "@@exception/ApiException";
import {removeAdminUserLoginColumn} from "@/pages/api/v1/admin_user/login";
import _ from "lodash";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING);
const repo = conn[DB_TABLE.ADMIN_USER];

async function getUserByToken(req: NextApiRequest,) {
    const {token} = req.query

    if (_.isEmpty(token)) {
        throw new ApiException("reset_password.token_mismatch")
    }

    const adminUser = await repo.findFirst({where: {token}});
    if (adminUser && moment(adminUser.tokenExpire).diff(moment()) > 0) {
        adminUser.accessToken = tokenHelper.genToken(adminUser);

        const {id, ...data} = adminUser
        await repo.update({where: {id}, data});
        return {result: dbHelper.changeAdminUserResult(conn, removeAdminUserLoginColumn(adminUser))};
    } else {
        throw new ApiException("reset_password.token_mismatch")
    }
}

const apiFunc = {
    GET: getUserByToken,
}

export default apiHelper.withSource(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))