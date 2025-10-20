import {genConnection} from "@/lib/prisma";
import {DB} from "@@enum/DBEnum";

type PublishProp = { repo, stagingData, withLocale? }


async function handlePublish({repo, stagingData}: PublishProp) {
    const {id, ...data} = stagingData;
    const whereCl = {where: {id}};

    if (stagingData?.markDelete === 1) {
        await repo.staging.delete(whereCl)

        try {
            await repo.live.delete(whereCl)
        } catch (e) {

        }


        return stagingData;
    } else {
        await repo.staging.update({...whereCl, data: {publish: true}});
        return await repo.live.upsert({
            ...whereCl,
            update: data,
            create: stagingData
        })
    }
}

async function publishBulk(repo, data) {
    const stagingData = await repo.staging.findMany({where: {id: {in: data}}})
    const promise = stagingData.map(async v => {
        return handlePublish({repo, stagingData: v});
    })
    return Promise.all(promise);
}

export async function publishProcess(table, data) {
    const repo = {
        staging: genConnection(DB.STAGING)[table],
        live: genConnection(DB.LIVE)[table]
    };
    return await publishBulk(repo, data)
}