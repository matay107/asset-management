import apiHelper from "@@helper/server/apiHelper";
import {NextApiRequest} from "next";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {genConnection} from "@/lib/prisma";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING)
const repo = conn[DB_TABLE.WEB_CONTENT];

async function updateWebContent(req: NextApiRequest) {
    let {id} = req.query;
    let data = req.body;
    const result = dbHelper.changeWebContentResult(conn, await repo.update({
        where: {id: Number(id)},
        data: dbHelper.changeWebContentToDB(conn, {...data, publish: false})
    }));
    await apiHelper.addRevision(req, DB_TABLE.WEB_CONTENT, result);

    return {result}
}


const apiFunc = {
    PUT: updateWebContent,
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))