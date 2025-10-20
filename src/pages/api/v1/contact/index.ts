import apiHelper from "@@helper/server/apiHelper";
import {NextApiRequest} from "next";

async function createContact(req: NextApiRequest) {

    return {result: {...req.body, headers: req.headers}}
}

const apiFunc = {
    POST: createContact
}

export default apiHelper.withRecaptcha(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)