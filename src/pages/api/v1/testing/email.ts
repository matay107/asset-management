import apiHelper from "@@helper/server/apiHelper";
import {NextApiRequest} from "next";
import mailHelper from "@@helper/server/mailHelper";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig();

async function sendTestEmail(req: NextApiRequest) {

    const data = req.body;
    return {
        result: await mailHelper.send({
            to: data.email,
            subject: "Test email from " + publicRuntimeConfig.DOMAIN,
            text: "Test email body " + publicRuntimeConfig.DOMAIN,
            isStaging: true,
        })
    }
}

const apiFunc = {
    POST: sendTestEmail,
}

export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
)