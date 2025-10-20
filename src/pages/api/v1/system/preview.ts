import apiHelper from "@@helper/server/apiHelper";
import {NextApiRequest, NextApiResponse} from "next";

const apiFunc = {
    GET: (req: NextApiRequest, res: NextApiResponse) => {
        res.setPreviewData({})
    },
    DELETE: (req: NextApiRequest, res: NextApiResponse) => {
        res.clearPreviewData()
    },
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)