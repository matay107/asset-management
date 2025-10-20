import {NextApiRequest} from "next";
import apiHelper from "@@helper/server/apiHelper";
import fileManagerConnector from "@@helper/server/fileManagerConnector";

export const config = {
    api: {
        bodyParser: false,
    },
}

async function handler(req: NextApiRequest) {
    const {result} = await fileManagerConnector.upload(req);
    return {result}
}

const apiFunc = {
    POST: handler,
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))

