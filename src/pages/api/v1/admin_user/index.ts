import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import _ from "lodash";
import {genConnection} from "@/lib/prisma";
import moment from "moment";
import {ApiException} from "@@exception/ApiException";
import {NextApiRequest} from "next";
import cryptHelper from "@@helper/client/cryptHelper";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import {AdminUser} from "@@types/BaseCMSTypes";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING)
const repo = conn[DB_TABLE.ADMIN_USER];

const checkDuplicateWithOldPassword = (newPassword: string, adminData: AdminUser): string => {

    let previous_pwd = _.isEmpty(adminData?.previousPwd) ? [] : adminData?.previousPwd.split(',');

    if (previous_pwd.length > 0 && previous_pwd.includes(newPassword)) {
        throw new ApiException("reset_password.duplicate_with_old_password")
    }

    previous_pwd.push(newPassword);

    if (previous_pwd.length > 5) {
        previous_pwd.shift()
    }
    return previous_pwd.join(',');
}

export function removeAdminUserColumn(data) {

    if (!data) return data

    const {
        previousPwd,
        token,
        tokenExpire,
        accessToken,
        createdAt,
        updatedAt,
        ...returnData
    } = data;

    if (!_.isEmpty(returnData.password)) {
        returnData.password = "has_password";
    }
    return returnData
}

export async function saveAdminUser(data, id = null) {

    if (!_.isEmpty(data.password)) {
        let adminUser: AdminUser = null;
        let pwdExpireSetting = await conn.setting.findFirst({where: {id: PROJECT_SETTING.PASSWORD_EXPIRE}});
        if (id) {
            adminUser = await repo.findUnique({where: {id}});
        }

        if (data?.old_password) {
            if (adminUser?.password && cryptHelper.decryptData(data.old_password) !== cryptHelper.decryptData(adminUser?.password)) {
                throw new ApiException("reset_password.wrong_old_password")
            }

            delete data.old_password;
        }

        data = {
            ...data,
            previousPwd: checkDuplicateWithOldPassword(data.password, adminUser),
            password: data.password,
        }

        if (pwdExpireSetting?.value === 'yes') {
            data = {...data, passwordExpire: moment().add(60, 'days').toDate()}
        }
    }

    data = dbHelper.changeAdminUserToDB(conn, data);

    if (id) {
        return removeAdminUserColumn(await repo.update({where: {id}, data}))
    } else {
        return removeAdminUserColumn(await repo.create({data}))
    }

}

async function getAllUser() {
    return {
        result: dbHelper.changeAdminUserResult(conn, await repo.findMany({
            select: {id: true, name: true, email: true, role: true, locale: true, enable: true, imageUrl: true},
            where: {NOT: {email: "tomojung@gmail.com"}}
        }))
    }
}

async function createNewUser(req: NextApiRequest) {
    const data = req.body;
    return {result: dbHelper.changeAdminUserResult(conn, await saveAdminUser(data))}
}

const apiFunc = {
    GET: getAllUser,
    POST: createNewUser
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)