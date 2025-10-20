import {NextApiRequest} from "next";
import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {convertFindManyType, genConnection} from "@/lib/prisma";
import {Prisma} from "@prisma/client";
import {publishProcess} from "@@helper/server/apiHelper/publishProcessHelper";

const repo = genConnection(DB.STAGING)[DB_TABLE.SETTING];

async function getAllSetting(req: NextApiRequest) {
    let query: Prisma.SettingFindManyArgs = convertFindManyType(req);
    query = {
        select: {id: true, value: true, publish: true},
        ...query
    }
    return {result: await repo.findMany(query)}
}

async function saveSetting(req) {

    const promise = req.body.map(async v => {
        const {id, value} = v;
        const result = await repo.upsert({
            where: {id},
            update: {value: String(value), publish: false},
            create: {value: String(value), id}
        });
        await apiHelper.addRevision(req, DB_TABLE.SETTING, result);

        return result;
    })
    return {result: await Promise.all(promise)};
}

async function publishSetting(req: NextApiRequest) {
    return {result: await publishProcess(DB_TABLE.SETTING, req.body)}
}

const apiFunc = {
    GET: getAllSetting,
    POST: saveSetting,
    PATCH: publishSetting
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)