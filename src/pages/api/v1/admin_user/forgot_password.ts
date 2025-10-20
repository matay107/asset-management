import {NextApiRequest} from "next";
import moment from "moment";
import mailHelper from "@@helper/server/mailHelper";
import getConfig from "next/config";
import apiHelper from "@@helper/server/apiHelper";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import tokenHelper from "@@helper/server/tokenHelper";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import _ from "lodash";

const forgotPasswordTokenDuration = 1;

const {publicRuntimeConfig} = getConfig();
const repo = genConnection(DB.STAGING)[DB_TABLE.ADMIN_USER];

async function sendForgotPasswordEmail(req: NextApiRequest) {
    const postData = req.body;
    const result = await repo.findFirst({
        where: {email: postData.email, enable: true},
    });
    if (_.isEmpty(result)) {
        return {message: ["login.forgot.submitted"]};
    }

    const data = {
        token: tokenHelper.genToken(postData.email).slice(-10),
        tokenExpire: moment().add(forgotPasswordTokenDuration, "hours").toDate(),
    };

    await repo.update({where: {id: result.id}, data});

    if (process.env.NODE_ENV === "production") {
        await mailHelper.send({
            to: postData.email,
            subject: "Reset password for " + publicRuntimeConfig.DOMAIN + " Admin",
            text: "Reset password for " + publicRuntimeConfig.DOMAIN + " Admin",
            templatePath: "public/mail_template/forgot_password.html",
            templateReplacement: {
                app_name: publicRuntimeConfig.DOMAIN,
                website_url: publicRuntimeConfig.WEBSITE_URL,
                full_name: `${result.name}`,
                reset_url: `${publicRuntimeConfig.WEBSITE_URL}${BACKSTAGE_ROUTE.resetPassword.url}/${data.token}`,
                year: new Date().getFullYear(),
                tokenDuration: forgotPasswordTokenDuration,
            },
        });
    }
    return {message: ["login.forgot.submitted"]};
}

const apiFunc = {
    POST: sendForgotPasswordEmail,
};

export default apiHelper.withSource(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc)
);
