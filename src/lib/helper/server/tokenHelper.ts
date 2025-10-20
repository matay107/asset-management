import jwt, {JwtPayload} from "jsonwebtoken";
import {AuthException} from "@@exception/AuthException";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import _ from "lodash";

const APP_KEY = "vOVH6sdmpNWjRRIqCc7rdxs01lwHzfr3";
const tokenHelper = {
    checkToken,
    genToken,
    checkRecaptcha
}

export default tokenHelper;

async function checkToken(req) {

    if (!req?.headers?.authorization) {
        throw new AuthException("invalid token")
    }

    const accessToken = req.headers.authorization.split(" ")[1];
    const result = await jwt.verify(accessToken, APP_KEY) as JwtPayload;
    if (result.exp <= Date.now()) {
        throw new AuthException("token expire")
    }
    return result;
}

function genToken(data, duration = 24) {
    return jwt.sign({
        adminUserId: data.id,
        user: data.name,
        iat: Date.now(),
        exp: Date.now() + (3600 * 1000 * duration)
    }, APP_KEY)
}

async function checkRecaptcha(req) {
    const repo = genConnection(DB.STAGING)[DB_TABLE.SETTING];
    const token = req.headers["x-recaptcha-token"];
    const key = await repo.findFirst({
        where: {id: PROJECT_SETTING.RECAPTCHA_SECRET_KEY}
    })

    if (_.isEmpty(key) || _.isEmpty(key.value)) {
        return;
    }

    if (_.isEmpty(token)) {
        throw new AuthException("invalid recaptcha")
    }

    const url = `https://www.google.com/recaptcha/api/siteverify?secret=${key.value}&response=${token}`;

    const response = await fetch(url, {method: 'post'})
    const data = await response.json();

    if (!data.success || data.score < 0.5) {
        throw new AuthException("invalid recaptcha")
    }
    return data;
}
