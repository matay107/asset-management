import apiHelper from "@@helper/server/apiHelper";
import {NextApiRequest} from "next";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import _ from "lodash";
import {ApiException} from "@@exception/ApiException";
import dbHelper from "@@helper/server/dbHelper";

const conn = genConnection(DB.STAGING);
const repo = conn[DB_TABLE.REVISION_LOG];

async function getAllRevision(req: NextApiRequest) {

    const {model, refId} = req.query
    
    if (_.isEmpty(model) || _.isEmpty(refId)) {
        throw new ApiException("error.bad_request")
    }
    return {result: dbHelper.changeRevisionLogResult(conn, await repo.findMany({where: {model, refId}}))}
}

const apiFunc = {
    GET: getAllRevision
}
export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))