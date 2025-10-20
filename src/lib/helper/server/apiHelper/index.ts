import cryptHelper from "@@helper/client/cryptHelper";
import tokenHelper from "@@helper/server/tokenHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {MethodException} from "@@exception/MethodException";
import {AuthException} from "@@exception/AuthException";
import {genConnection} from "@/lib/prisma";
import _ from "lodash";
import {AdminLog} from "@@types/BaseCMSTypes";
import ip from "ip";
import dbHelper from "@@helper/server/dbHelper";


const apiHelper = {
    withAccessTokenAuth,
    withSource,
    withRecaptcha,
    addRevision,
    addLogToDB
};
export default apiHelper;

const processList = {
    GET: {
        message: ["global.success"],
        action: "retrieved",
    },
    DELETE: {
        message: ["global.delete_success"],
        action: "deleted",
    },
    POST: {
        message: ["global.save_success"],
        action: "created",
    },
    PUT: {
        message: ["global.save_success"],
        action: "updated",
    },
    PATCH: {
        message: ["global.publish_success"],
        action: "published",
    },
};

async function addLog(req, status, error = null) {
    if (req.method === "GET") return;
    const action = req.url.replace("/api/v1/", "");
    if (action === "admin_log" && req.body.action === "Access Page") return;
    let adminData = null;

    if (!_.isEmpty(req?.headers?.authorization)) {
        adminData = await tokenHelper.checkToken(req);
    }

    await addLogToDB({
        action,
        description: `The ${req.url} was ${processList[req.method].action} ${
            status === "success" ? "" : "un"
        }successfully`,
        data: {query: req.query, body: req.body, error},
        adminUserId: adminData?.adminUserId,
        user: adminData?.user,
    });
}

async function addRevision(req, table, result) {
    const adminUser = await tokenHelper.checkToken(req);
    const conn = genConnection(DB.STAGING);
    const repo = conn[DB_TABLE.REVISION_LOG];
    await repo.create({
        data: dbHelper.changeRevisionLogToDB(conn, {
            model: table,
            refId: String(result.id),
            data: result,
            adminUser: adminUser.user,
        }),
    });
}

function checkSource(req, allowMethod) {
    if (!allowMethod.includes(req.method)) {
        throw new MethodException(`Method ${req.method} Not Allowed`);
    }
    if (process.env.NODE_ENV !== "production") {
        return;
    }
    if (_.isEmpty(req.headers?.["x-source"])) {
        throw new AuthException("Not Authorize");
    }
    const decrypt = cryptHelper.decryptData(req.headers["x-source"]);
    if (decrypt !== req.headers["user-agent"]) {
        throw new AuthException("Not Authorize");
    }
}

function withSource(handler, allowMethod) {
    return async (req, res) => {
        try {
            checkSource(req, allowMethod);
            const response = await handler(req, res);
            await addLog(req, "success");
            if (!res.finished) {
                return res.status(200).json({
                    message: processList[req.method].message,
                    status: "success",
                    ...response,
                });
            }
        } catch (error) {
            let err = error;
            try {
                await addLog(req, "error", error.toString());
            } catch (e) {
                err = e;
            }

            return res.status(err?.httpCode || 400).json({
                status: "error",
                result: err,
                message: [err.errorText || err.message],
            });
        }
    };
}

function withAccessTokenAuth(handler, allowMethod) {
    return withSource(async (req, res) => {
        await tokenHelper.checkToken(req);
        return await handler(req, res);
    }, allowMethod);
}

function withRecaptcha(handler, allowMethod) {
    return withSource(async (req, res) => {
        await tokenHelper.checkRecaptcha(req);
        return await handler(req, res);
    }, allowMethod);
}

async function addLogToDB(data: Partial<AdminLog>) {
    const conn = genConnection(DB.STAGING);
    return dbHelper.changeAdminLogResult(conn, await conn[DB_TABLE.ADMIN_LOG].create({
        data: {
            ...dbHelper.changeAdminLogToDB(conn, data),
            ip: ip.address()
        }
    }));
}
