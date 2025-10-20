import apiHelper from "@@helper/server/apiHelper";
import {NextApiRequest} from "next";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {convertFindManyType, genConnection} from "@/lib/prisma";
import {Prisma} from "@prisma/client";
import _ from "lodash";
import {publishProcess} from "@@helper/server/apiHelper/publishProcessHelper";
import {faker} from "@faker-js/faker";
import getConfig from "next/config";
import dbHelper from "@@helper/server/dbHelper";

const {publicRuntimeConfig} = getConfig();
const conn = genConnection(DB.STAGING)
const repo = conn[DB_TABLE.PRODUCT];

async function getAllProduct(req: NextApiRequest) {
    let query: Prisma.WebContentFindManyArgs = convertFindManyType(req);
    return {result: dbHelper.changeProductResult(conn, await repo.findMany(query))};
}

async function createProduct(req: NextApiRequest) {
    let data = dbHelper.changeProductToDB(conn, {...req.body});
    const result = dbHelper.changeProductResult(conn, await repo.create({data}));
    await apiHelper.addRevision(req,DB_TABLE.PRODUCT, result);
    return {result};
}

async function updateProduct(req: NextApiRequest) {
    const promise = req.body.map(async (v) => {
        const {id, ...data} = v;
        const result = dbHelper.changeProductResult(conn, await repo.upsert({
            where: {id},
            update: dbHelper.changeProductToDB(conn, {...data, publish: false}),
            create: dbHelper.changeProductToDB(conn, {...data, id}),
        }));

        await apiHelper.addRevision(req,DB_TABLE.PRODUCT, result);

        return result;
    });
    return {result: await Promise.all(promise)};
}

async function handleSoftDelete(id: number[]) {
    if (_.isEmpty(id)) {
        return;
    }
    let condition = {where: {id: {in: id}}};
    await repo.updateMany({
        ...condition,
        data: {markDelete: true, publish: false},
    });
    return dbHelper.changeProductResult(conn, await repo.findMany({...condition}));
}

async function handleDelete(id: number[]) {
    if (_.isEmpty(id)) {
        return;
    }
    let condition = {where: {id: {in: id}}};
    const result = await repo.findMany({...condition});
    await repo.deleteMany({...condition});
    return dbHelper.changeProductResult(conn, result);
}

async function deleteProduct(req: NextApiRequest) {
    let id = req.body;
    if (publicRuntimeConfig.HAS_PUBLISH) {
        return {result: await handleSoftDelete(id)};
    } else {
        return {result: await handleDelete(id)};
    }
}

async function publishProduct(req: NextApiRequest) {
    return {result: await publishProcess(DB_TABLE.PRODUCT, req.body)};
}

const apiFunc = {
    GET: getAllProduct,
    PUT: updateProduct,
    POST: createProduct,
    PATCH: publishProduct,
    DELETE: deleteProduct,
};

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
);
