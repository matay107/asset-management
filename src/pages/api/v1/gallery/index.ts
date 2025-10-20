import apiHelper from "@@helper/server/apiHelper";
import {NextApiRequest} from "next";
import getConfig from "next/config";
import path from "path";
import fs from "fs";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {convertFindManyType, genConnection} from "@/lib/prisma";
import {Prisma} from "@prisma/client";
import {publishProcess} from "@@helper/server/apiHelper/publishProcessHelper";
import _ from "lodash";
import fileManagerConnector from "@@helper/server/fileManagerConnector";
import dbHelper from "@@helper/server/dbHelper";

const {serverRuntimeConfig, publicRuntimeConfig} = getConfig()

const conn = genConnection(DB.STAGING)
const repo = conn[DB_TABLE.GALLERY];


async function getAllGallery(req: NextApiRequest) {
    let query: Prisma.GalleryFindManyArgs = convertFindManyType(req);
    return {result: dbHelper.changeGalleryResult(conn, await repo.findMany(query))}
}


async function handleSoftDelete(id: number[]) {
    if (_.isEmpty(id)) {
        return
    }
    let condition = {where: {id: {in: id}}}
    await repo.updateMany({...condition, data: {markDelete: true, publish: false}})
    return dbHelper.changeGalleryResult(conn, await repo.findMany({...condition}));
}

async function deleteFile(filePath: string) {
    const fullPath = path.join(serverRuntimeConfig.PROJECT_ROOT, filePath);
    await fs.unlinkSync(fullPath);
}

async function handleDelete(id: number[]) {
    if (_.isEmpty(id)) {
        return
    }
    const whereCl = {where: {id: {in: id}}};
    const result = await repo.findMany(whereCl)

    const promise = result.map(async v => {
        await deleteFile(publicRuntimeConfig.RESOURCE_PROVIDER === "server" ? v.url : v.pic);
    })

    await Promise.all(promise)
    await repo.deleteMany(whereCl);

    return dbHelper.changeGalleryResult(conn, result);
}


async function deleteGallery(req: NextApiRequest) {
    let id = req.body;
    if (publicRuntimeConfig.HAS_PUBLISH) {
        return {result: await handleSoftDelete(id)};
    } else {
        const result = await handleDelete(id);
        result.map(async v => {
            await fileManagerConnector.deleteGallery(v.pic);
        })
        return {result};
    }
}

async function publishGallery(req: NextApiRequest) {
    const result = await publishProcess(DB_TABLE.GALLERY, req.body);
    const promise = result.filter(v => v.markDelete).map(async v => {
        await fileManagerConnector.deleteGallery(v.pic);
    })
    await Promise.all(promise)
    return {result}
}


async function updateGallery(req: NextApiRequest) {
    const promise = req.body.map(async v => {
        const {id, ...data} = v;
        return await repo.upsert({
            where: {id},
            update: dbHelper.changeGalleryToDB(conn, {...data, publish: false}),
            create: dbHelper.changeGalleryToDB(conn, {...data, id}),
        });
    })
    return {result: dbHelper.changeGalleryResult(conn, await Promise.all(promise))};
}

const apiFunc = {
    GET: getAllGallery,
    PUT: updateGallery,
    PATCH: publishGallery,
    DELETE: deleteGallery,
}


export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))