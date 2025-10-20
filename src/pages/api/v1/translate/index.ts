import {NextApiRequest} from "next";
import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {genConnection} from "@/lib/prisma";
import fs from "fs";
import path from "path";
import getConfig from "next/config";
import {flatten} from "flat";
import {publishProcess} from "@@helper/server/apiHelper/publishProcessHelper";
import dbHelper from "@@helper/server/dbHelper";

const {serverRuntimeConfig} = getConfig()
const conn = genConnection(DB.STAGING);
const repo = conn[DB_TABLE.TRANSLATE];

async function getAllTranslation() {
    return {result: dbHelper.changeTranslateResult(conn, await repo.findMany())};
}

async function saveTranslation(req: NextApiRequest) {
    const promise = req.body.map(async v => {
        const {id, ...data} = v;
        const result = dbHelper.changeTranslateResult(conn, await repo.upsert({
            where: {id},
            update: dbHelper.changeTranslateToDB(conn, {...data, publish: false}),
            create: dbHelper.changeTranslateToDB(conn, {...data, id})
        }));

        await apiHelper.addRevision(req, DB_TABLE.TRANSLATE, result);

        return result;
    })
    return {result: await Promise.all(promise)};
}

async function syncTranslation(req: NextApiRequest) {
    let rawData = fs.readFileSync(path.join(serverRuntimeConfig.PROJECT_ROOT, 'src', 'locales', 'en', 'common.json'));
    let jsonData = flatten(JSON.parse(rawData.toString()));

    const allFrontTranslate = await repo.findMany();
    const arrKey = allFrontTranslate.map(v => v.key);

    const diff = Object.keys(jsonData).filter(k => !arrKey.includes(k)).map(k => ({
        group: "common",
        key: k,
        text: {en: jsonData[k]},
        publish: false
    }))

    const promise = diff.map(async v => {
        const temp = await repo.create({data: dbHelper.changeTranslateToDB(conn, v)})

        await apiHelper.addRevision(req, DB_TABLE.TRANSLATE, temp);

        return temp;
    })

    return {result: dbHelper.changeTranslateResult(conn, await Promise.all(promise))};
}

async function publishTranslation(req: NextApiRequest) {
    return {result: await publishProcess(DB_TABLE.TRANSLATE, req.body)}
}

const apiFunc = {
    GET: getAllTranslation,
    PUT: saveTranslation,
    POST: syncTranslation,
    PATCH: publishTranslation,
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))