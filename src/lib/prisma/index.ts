import {PrismaClient} from '@prisma/client'
import {DB} from "@@enum/DBEnum";
import _ from "lodash";
import qs from "qs";
import {flatten, unflatten} from "flat";

declare global {
    var prisma: PrismaClient;
}

type PrismaListProp = {
    [index: string]: PrismaClient
}

const genConnectionString = (connection) => {
    switch (connection) {
        case DB.LIVE:
            return process.env.DB_URL_LIVE
        default:
            return process.env.DB_URL
    }
}

let prisma: PrismaListProp = {}

export const genConnection = (connection: DB) => {
    if (prisma[connection]) {
        return prisma[connection];
    }
    return prisma[connection] = new PrismaClient({
        errorFormat: "minimal",
        datasources: {db: {url: genConnectionString(connection),},},
    })
}

export const isSupportJson = (conn) => {
    return conn._engineConfig.activeProvider !== "sqlserver";
}

export const convertFindManyType = <T>(req): T => {

    if (!req.query) {
        return
    }

    const query = qs.parse(unflatten(flatten(req.query))) as any


    if (query.skip) {
        query.skip = Number(query.skip)
    }
    if (query.take) {
        query.take = Number(query.take)
    }

    if (query.where) {
        query.where = Object.entries(query.where).reduce((obj, [k, v]) => {
            if (Array.isArray(v)) {
                if (v.some(elm => !_.isEmpty(elm))) {
                    return {...obj, [k]: v}
                }
            } else if (!_.isEmpty(v)) {
                switch (k) {
                    case "refId":
                        return {...obj, [k]: Number(v)}
                    default :
                        return {...obj, [k]: v}
                }
            }
            return obj;
        }, {})
    }
    return query;
}