import {NextApiRequest} from "next";
import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {genConnection} from "@/lib/prisma";
import fileManagerConnector from "@@helper/server/fileManagerConnector";
import dbHelper from "@@helper/server/dbHelper";

export const config = {api: {bodyParser: false}};

const conn = genConnection(DB.STAGING)
const repo = conn[DB_TABLE.GALLERY];


async function handler(req: NextApiRequest) {
    const {result, fields} = await fileManagerConnector.upload(req);

    const data = dbHelper.changeGalleryToDB(conn, result.map(v => ({
        pic: v.name,
        url: v.url,
        refId: Number(fields.refId),
        typeId: fields.typeId,
        alt: {}
    })))

    return {result: await repo.createMany({data})}
}

const apiFunc = {
    POST: handler,
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))

