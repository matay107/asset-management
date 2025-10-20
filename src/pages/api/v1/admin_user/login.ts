import {NextApiRequest} from "next";
import tokenHelper from "@@helper/server/tokenHelper";
import apiHelper from "@@helper/server/apiHelper";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import cryptHelper from "@@helper/client/cryptHelper";
import {ApiException} from "@@exception/ApiException";
import _ from "lodash";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING)
const repo = conn[DB_TABLE.ADMIN_USER];


export type UserLoginRequestProp = {
    name?: string,
    email: string,
    password?: string,
    imageUrl?: string,
    channel: "social" | "auto_login" | "form"
}

export function removeAdminUserLoginColumn(data) {
    const {
        previousPwd,
        token,
        tokenExpire,
        createdAt,
        updatedAt,
        ...returnData
    } = data;

    if (!_.isEmpty(returnData.password)) {
        returnData.password = "has_password";
    }

    return returnData
}

async function login(req: NextApiRequest) {
    const postData: UserLoginRequestProp = req.body;
    const adminUser = await repo.findFirst({where: {email: postData.email, enable: true}})

    if (_.isEmpty(adminUser)) {
        throw new ApiException("login.login_error")
    }

    if (postData.channel === "form") {
        if (cryptHelper.decryptData(postData.password) !== cryptHelper.decryptData(adminUser.password)) {
            throw new ApiException("login.login_error")
        }
    }
    if (postData.imageUrl !== undefined) {
        adminUser.imageUrl = postData.imageUrl;
    }
    adminUser.accessToken = tokenHelper.genToken(adminUser);

    const {id, ...data} = adminUser
    await repo.update({where: {id}, data});

    return {result: dbHelper.changeAdminUserResult(conn, removeAdminUserLoginColumn(adminUser))}
}

const apiFunc = {
    POST: login,
}

export default apiHelper.withSource(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))

