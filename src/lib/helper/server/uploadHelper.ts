import fs from "fs";
import isImage from "is-image";
import sizeOf from "image-size";
import filesize from "filesize";
import path from "path";
import formidable from 'formidable';
import getConfig from "next/config";
import {fileHelper} from "@@helper/client/fileHelper";

import sharp from "sharp";
import {FileProp} from "@@types/BaseCMSTypes";
import {sharpConfig, UploadResultProp} from "@@helper/server/fileManagerConnector";


const {serverRuntimeConfig} = getConfig()

export const uploadHelper = {
    upload,
    getFileStat,
    compress
}


function getFileStat(pathFromRoot): FileProp {
    const stat = fs.statSync(pathFromRoot);

    let dimension = {};

    if (isImage(pathFromRoot)) {
        dimension = {imageProp: sizeOf(pathFromRoot)};
    }

    const url = pathFromRoot.replace(serverRuntimeConfig.PROJECT_ROOT, '');

    return {
        name: url.replace(`/${serverRuntimeConfig.RESOURCE_PREFIX}/`, ''),
        url,
        ext: fileHelper.getExt(pathFromRoot),
        type: stat.isFile() ? "file" : "folder",
        size: filesize(stat.size),
        ctime: stat.ctime,
        birthtime: stat.birthtime,
        ...dimension
    }
}

async function compress(imagePath) {
    sharp.cache(false);
    const ext = fileHelper.getExt(imagePath);

    const tempFile = path.join(serverRuntimeConfig.PROJECT_ROOT, serverRuntimeConfig.RESOURCE_PREFIX, serverRuntimeConfig.TEMP_PATH, fileHelper.basename(imagePath));
    const destFile = path.join(serverRuntimeConfig.PROJECT_ROOT, serverRuntimeConfig.RESOURCE_PREFIX, imagePath);
    switch (ext) {
        case  "jpg" :
        case  "jpeg" :
        case  "png" :
        case  "webp" :

            await fs.renameSync(destFile, tempFile);
            const image = sharp(tempFile);
            const meta = await image.metadata()
            const {format} = meta
            await image[format](sharpConfig[format]).toFile(destFile);

            fs.unlinkSync(tempFile);
            break;
        default :
            break;
    }
    return getFileStat(destFile)
}

async function moveFileToDestination(original, destination): Promise<FileProp> {

    const ext = fileHelper.getExt(destination);

    switch (ext) {
        case  "jpg" :
        case  "jpeg" :
        case  "png" :
        case  "webp" :
            const image = sharp(original);
            const meta = await image.metadata()
            const {format} = meta
            await image[format](sharpConfig[format]).toFile(destination);
            break;
        default :
            fs.renameSync(original, destination);
            break;
    }

    await fs.unlinkSync(original)
    return getFileStat(destination)
}

const handleUpload = (form, req, prefix): UploadResultProp => new Promise((resolve, reject) => {

    form.parse(req, async function (err, fields, files) {
        if (err) {
            reject(err)
        }
        const destFolder = path.join(prefix, fields.folder);
        fs.mkdirSync(destFolder, {
            recursive: true
        });

        if (files.file) {
            if (!files.file.length) {
                const uploadFile = await moveFileToDestination(files.file.filepath, path.join(destFolder, files.file.originalFilename))
                resolve({result: [uploadFile], fields});

            } else {
                let result = [];
                for (let i = 0; i < files.file.length; i++) {
                    const v = files.file[i];
                    const uploadFile = await moveFileToDestination(v.filepath, path.join(destFolder, v.originalFilename))
                    result = [...result, uploadFile]
                }
                return resolve({result, fields});
            }
        }
    });
});


async function upload(req): Promise<UploadResultProp> {

    const prefix = path.join(serverRuntimeConfig.PROJECT_ROOT, serverRuntimeConfig.RESOURCE_PREFIX)

    const form = formidable({
        uploadDir: path.join(prefix, serverRuntimeConfig.TEMP_PATH),
        multiples: true
    });

    return await handleUpload(form, req, prefix);
}
