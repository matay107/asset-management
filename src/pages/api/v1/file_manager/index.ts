import {NextApiRequest} from "next";
import apiHelper from "@@helper/server/apiHelper";
import fileManagerConnector from "@@helper/server/fileManagerConnector";

export const config = {
    api: {
        bodyParser: {
            sizeLimit: "10mb",
        },
    },
}

async function get(req: NextApiRequest) {
    return {
        result: await fileManagerConnector.get(req.query?.path.toString() || ""),
    }
}

const apiFunc = {
    GET: get,
    POST: async (req: NextApiRequest) => ({result: await fileManagerConnector[req.body.action](req)}),
    DELETE: async (req: NextApiRequest) => await fileManagerConnector.delete(req)
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))