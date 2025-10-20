import nodemailer from 'nodemailer';

import fs from 'fs';
import getConfig from 'next/config'
import path from 'path'
import * as handlebars from "handlebars";
import _ from "lodash";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import Mail from "nodemailer/lib/mailer";
import apiHelper from "@@helper/server/apiHelper";

const mailHelper = {
    send
}

export default mailHelper;

type MailOptionProp = Mail.Options & {
    templatePath?: string,
    templateReplacement?: {},
    isStaging?: boolean
}

const getTransporter = async (setting) => {


    const port = parseInt(setting[PROJECT_SETTING.MAIL_PORT]);

    return nodemailer.createTransport({
        host: setting[PROJECT_SETTING.MAIL_HOST],
        port,
        secure: port === 465,
        auth: {
            user: setting[PROJECT_SETTING.MAIL_USER],
            pass: setting[PROJECT_SETTING.MAIL_PASSWORD],
        },
    });
}

const genHtmlTemplate = (templatePath, templateReplacement): string => {

    const fullPath = path.join(getConfig().serverRuntimeConfig.PROJECT_ROOT, templatePath);
    const html = fs.readFileSync(fullPath, {encoding: 'utf-8'});
    const template = handlebars.compile(html)
    return template(templateReplacement);
};

async function send({templatePath, templateReplacement, isStaging = false, ...mailOptions}: MailOptionProp) {

    try {
        const repo = genConnection(isStaging ? DB.STAGING : DB.LIVE)[DB_TABLE.SETTING];
        const temp = await repo.findMany({
            select: {id: true, value: true},
            where: {
                id: {
                    in: [
                        PROJECT_SETTING.MAIL_HOST,
                        PROJECT_SETTING.MAIL_PORT,
                        PROJECT_SETTING.MAIL_USER,
                        PROJECT_SETTING.MAIL_PASSWORD,
                        PROJECT_SETTING.NO_REPLY_EMAIL
                    ]
                }
            }
        });

        const setting = temp.reduce((acc, v) => ({...acc, [v.id]: v.value}), {});

        if (templatePath !== undefined) {
            mailOptions.html = genHtmlTemplate(templatePath, templateReplacement);
        }

        if (_.isEmpty(mailOptions.from)) {
            mailOptions.from = setting[PROJECT_SETTING.NO_REPLY_EMAIL];
        }

        const transporter = await getTransporter(setting)
        return await transporter.sendMail(mailOptions);
    } catch (error) {
        await apiHelper.addLogToDB({
            action: "Send Email",
            description: "Send email error",
            data: JSON.stringify(error.toString())
        })
        throw new Error("Email cannot send")
    }
}