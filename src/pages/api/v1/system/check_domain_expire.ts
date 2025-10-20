import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import getConfig from "next/config";
import moment from "moment";
import apiHelper from "@@helper/server/apiHelper";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {genConnection} from "@/lib/prisma";
import {ApiException} from "@@exception/ApiException";
import _ from "lodash";

const {serverRuntimeConfig, publicRuntimeConfig} = getConfig()
const repo = genConnection(DB.STAGING)[DB_TABLE.SETTING];

async function getDomainData(): Promise<string> {
    const url = `${serverRuntimeConfig.SAESORN_API_URL}/v1/getDomainExpiry/${publicRuntimeConfig.DOMAIN}`;
    const apiKey = serverRuntimeConfig.SAESORN_API_KEY;

    if (_.isEmpty(apiKey)) {
        throw new ApiException("Endpoint API key is missing");
    }

    const res = await fetch(url, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Accept: 'application/json',
            Authorization: `Bearer ${apiKey}`
        }
    });

    const response = await res.json()

    if (!res.ok) {
        throw new ApiException(response.message);
    }


    const where = {id: PROJECT_SETTING.DOMAIN_EXPIRE};
    const data = {value: response.expire};
    await repo.upsert({where, update: data, create: {...where, ...data}})
    return response.expire;
}

async function getDomainExpire() {
    const result = await repo.findUnique({where: {id: PROJECT_SETTING.DOMAIN_EXPIRE}});

    if (result?.value && moment(result.value).diff(moment(), 'days') > 0) {
        return {result: result.value};
    } else {
        return {result: await getDomainData()};
    }
}

const apiFunc = {
    GET: getDomainExpire,
}
export default apiHelper.withAccessTokenAuth(
    async (req, res) => await apiFunc[req.method](req, res),
    Object.keys(apiFunc))

