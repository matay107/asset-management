import cloudinary from 'cloudinary'
import {fileManagerConnectorProp, sharpConfig, UploadResultProp} from "@@helper/server/fileManagerConnector";
import {ApiException} from "@@exception/ApiException";
import {fileHelper} from "@@helper/client/fileHelper";
import filesize from "filesize";
import isImage from "is-image";
import formidable from 'formidable';
import {FileProp} from "@@types/BaseCMSTypes";
import sharp from 'sharp'
import path from "path";
import {NextApiRequest} from "next";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";

let upload_preset = "";
let isLoad = false;

const initCloudinary = async () => {

    if (isLoad) return;

    const repo = genConnection(DB.STAGING)[DB_TABLE.SETTING];

    const result = await repo.findMany({
        where: {
            id: {
                in: [
                    PROJECT_SETTING.CLOUDINARY_API_KEY,
                    PROJECT_SETTING.CLOUDINARY_API_SECRET,
                    PROJECT_SETTING.CLOUDINARY_CLOUD_NAME,
                    PROJECT_SETTING.CLOUDINARY_UPLOAD_PRESET,
                ]
            }
        }
    })

    const setting = result.reduce((acc, cur) => ({...acc, [cur.id]: cur.value}), {})

    cloudinary.v2.config({
        cloud_name: setting[PROJECT_SETTING.CLOUDINARY_CLOUD_NAME],
        api_key: setting[PROJECT_SETTING.CLOUDINARY_API_KEY],
        api_secret: setting[PROJECT_SETTING.CLOUDINARY_API_SECRET],
        secure: true
    });


    upload_preset = setting[PROJECT_SETTING.CLOUDINARY_UPLOAD_PRESET]
    isLoad = true
}

const isFile = (name) => name.includes(".")
const getPublicId = (name) => {

    if (!isImage(name)) return name

    const arr = name.split("/")
    const filename = arr.pop()
    return [...arr, filename.split(".")[0]].join("/")
}

const checkConnection = (): Promise<{ status: string }> => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.api.ping().then(result => resolve(result)).catch(reason => reject(reason));
})

const getAllFile = (folder) => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.search
        .expression(`folder=${folder}`)
        .sort_by('public_id', 'desc')
        .max_results(30)
        .execute()
        .then(result => resolve(result))
        .catch(reason => reject(reason));
})
const getById = (arrFileId) => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.api.resources_by_ids(arrFileId).then(result => resolve(result)).catch(reason => reject(reason));
});
const getSubFolder = (folder) => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.api.sub_folders(folder, {max_results: 100}).then(result => resolve(result)).catch(reason => reject(reason));
})
const handleCreateFolder = (folder) => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.api.create_folder(folder).then(result => resolve(result)).catch(reason => reject(reason));
})
const handleDeleteFolder = (folder) => new Promise(async (resolve, reject) => {
    cloudinary.v2.api.delete_folder(folder).then(result => resolve(result)).catch(reason => reject(reason));
})
const handleDeleteFile = (arrIds) => new Promise(async (resolve, reject) => {
    cloudinary.v2.api.delete_resources(arrIds).then(result => resolve(result)).catch(reason => reject(reason));
})
const handleDeleteByPrefix = (prefix) => new Promise(async (resolve, reject) => {
    cloudinary.v2.api.delete_resources_by_prefix(prefix, async function (error) {
        if (!error) {
            await handleDeleteFolder(prefix)
        }
    }).then(result => {
        handleDeleteFolder(prefix)
        resolve(result)
    }).catch(reason => reject(reason));
})
const renameFile = (oldName, newName) => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.uploader.rename(oldName, newName, {overwrite: true})
        .then(result => resolve(result))
        .catch(reason => reject(reason));
})
const handleRename = (from_public_id, to_public_id): Promise<FileProp> => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.api.resources({
        type: 'upload',
        prefix: from_public_id,
        max_results: 500
    })
        .then(async result => {
            if (result.resources.length < 1) {
                await handleDeleteFolder(from_public_id)
                resolve(null)
            }
            return result
        })
        .then(async result => {
            let isFolder = false
            const promiseList = result.resources
                .map(v => {
                    if (v.folder === from_public_id) {
                        isFolder = true
                    }
                    return renameFile(v.public_id, v.public_id.replace(from_public_id, to_public_id))
                })
            const renameResult = await Promise.all(promiseList)
            return {renameResult, isFolder}
        })
        .then(async ({renameResult, isFolder}) => {
            if (isFolder) {
                await handleDeleteFolder(from_public_id)
                const folder = await handleCreateFolder(to_public_id)
                resolve(mapFolder(folder))
            } else {
                resolve(mapFile(renameResult[0]))
            }
        }).catch(reason => reject(reason));

})

async function genBase64file(rawData) {
    const image = sharp(rawData);
    const {format} = await image.metadata()
    const buffer = await image[format](sharpConfig[format]).toBuffer().toString('base64');
    return `data:image/${format};base64,${buffer}`
}

async function compress(file) {
    const ext = fileHelper.getExt(file.originalFilename);
    if (Object.keys(sharpConfig).includes(ext)) {
        return await genBase64file(file.filepath)
    }
    return file.filepath
}

async function compressBuffer(bufferSource, ext) {
    if (Object.keys(sharpConfig).includes(ext)) {
        return await genBase64file(bufferSource)
    }
    return bufferSource
}

async function getByUrl(url) {
    const img = await fetch(url)
    return Buffer.from(await img.arrayBuffer())
}

function getOptimiseUrl(fileObj) {

    if (fileObj.resource_type === 'raw') {
        return fileObj.secure_url
    }

    const imgStr = cloudinary[fileObj.resource_type](`${fileObj.public_id}.${fileObj.format}`, {
        transformation: [
            {fetch_format: "auto"}
        ]
    })

    const rex = /<img[^>]+src='?([^'\s]+)'?\s*\/>/g;
    return rex.exec(imgStr)[1]

}


function mapFile(fileObj): FileProp {
    let dimension = {};
    if (isImage(fileObj.secure_url)) {
        dimension = {imageProp: {width: fileObj.width, height: fileObj.height, type: fileObj.format}}
    }

    return {
        name: isImage(fileObj.secure_url) ? `${fileObj.public_id}.${fileObj.format}` : `${fileObj.public_id}`,
        url: getOptimiseUrl(fileObj),
        ext: fileObj.format,
        type: "file",
        size: filesize(fileObj.bytes),
        birthtime: fileObj.created_at,
        ...dimension
    }
}

function mapFolder(folderObj): FileProp {
    return {name: folderObj.path, url: folderObj.path, ext: "", type: "folder"}
}

function genPublicId(filename) {

    const extList = ["bmp", "exif", "gif", "ico", "jpeg", "jpg", "jfif", "jp2", "jps", "raw", "tiff", "tif", "svg", "png", "webp",
        "avi", "flv", "m2v", "m3u8", "m4p", "m4v", "mkv", "mov", "mp4", "mpeg", "ogg", "ogv", "webm", "wmv", "pdf"]

    const ext = fileHelper.getExt(filename)

    if (!extList.includes(ext)) {
        return filename
    }

    return path.parse(filename).name
}


async function uploadToCloudinaryBuffer({buffer, folder, ext, filename}) {
    const img = await compressBuffer(buffer, ext);
    await initCloudinary()
    return await cloudinary.v2.uploader.upload(img, {
        folder,
        upload_preset,
        public_id: genPublicId(filename)
    })
}


const uploadToCloudinary = async (file, folder) => new Promise(async (resolve, reject) => {
    const img = await compress(file);
    await initCloudinary()
    await cloudinary.v2.uploader.upload(img, {
        folder,
        upload_preset,
        resource_type: "auto",
        public_id: genPublicId(file.originalFilename)
    }).then(result => resolve(result))
        .catch(reason => reject(reason));
})


async function createDownloadUrl(selected) {

    let prefixes = []
    let public_ids = []
    selected.map(v => {
        if (isFile(v)) {
            public_ids.push(getPublicId(v))
        } else {
            prefixes.push(v)
        }
    })

    let options = {}

    if (prefixes.length > 0) {
        options = {...options, prefixes}
    }
    if (public_ids.length > 0) {
        options = {...options, public_ids}
    }
    await initCloudinary()
    return cloudinary.v2.utils.download_archive_url(options);
}

async function handleCopyFile(arrFileId, folder = null) {
    const result: any = await getById(arrFileId);

    const promises = result.resources.map(async (v) => {

        const buffer = await getByUrl(v.secure_url)
        const filename = path.basename(v.secure_url)
        await initCloudinary()
        return await uploadToCloudinaryBuffer({
            buffer, folder: folder || v.folder, ext: fileHelper.getExt(filename), filename
        })
    })
    return await Promise.all(promises);
}


const handleCopyFolder = (from_folder, folder) => new Promise(async (resolve, reject) => {
    await initCloudinary()
    cloudinary.v2.api.resources({type: 'upload', prefix: from_folder, max_results: 500})
        .then(async result => {
            const promises = result.resources.map(async (v) => {
                const buffer = await getByUrl(v.secure_url)
                const filename = path.basename(v.secure_url)
                return await uploadToCloudinaryBuffer({
                    buffer, folder, ext: fileHelper.getExt(filename), filename
                })
            })
            resolve(await Promise.all(promises));
        })
        .catch(reason => reject(reason));
});

const handleUpload = (form, req): UploadResultProp => new Promise((resolve, reject) => {
    form.parse(req, async function (err, fields, files) {
        if (err) reject(err)

        if (!files.file) {
            resolve({result: [], fields})
        }
        try {
            if (!files.file.length) {
                const uploadFile: any = await uploadToCloudinary(files.file, fields.folder)
                resolve({result: [mapFile(uploadFile)], fields})
            } else {
                const promises = files.file.map(v => uploadToCloudinary(v, fields.folder))
                const result = await Promise.all(promises)
                resolve({result: result.map(v => mapFile(v)), fields})
            }
        } catch (e) {
            reject(e)
        }
    });
})


const cloudinaryConnector: fileManagerConnectorProp = {
    get: async (folder = '') => {
        let result = [];
        const allFile: any = await getAllFile(folder)
        if (!allFile?.resources) {
            throw new ApiException("Cannot connect to cloudinary")
        }

        const sub_folder: any = await getSubFolder(folder)

        if (sub_folder.total_count > 0) {
            result = [...result, ...sub_folder.folders.map(v => mapFolder(v))]
        }

        return [...result, ...allFile.resources.map(v => mapFile(v))]
    },
    upload: async (req) => {
        const form = formidable({
            multiples: true
        });
        return await handleUpload(form, req);

    },
    createFolder: async (req: NextApiRequest) => {
        const folder = await handleCreateFolder(req.body.dir)
        return mapFolder(folder)
    },
    createFile: async (req: NextApiRequest) => {
        const filename = fileHelper.basename(req.body.destination)
        const folder = req.body.destination.replace(`/${filename}`, '')

        const uploadFile = await uploadToCloudinaryBuffer({
            buffer: new Buffer(req.body.file.replace(/^data:image\/\w+;base64,/, ""), 'base64'),
            folder,
            filename,
            ext: fileHelper.getExt(filename)
        })
        return mapFile(uploadFile)
    },
    rename: async (req: NextApiRequest) => {
        const {oldName, newName} = req.body
        const from_public_id = getPublicId(oldName)
        const to_public_id = getPublicId(newName)
        return await handleRename(from_public_id, to_public_id);
    },
    minify: async (req: NextApiRequest) => {
        if (req.body.files == undefined || req.body.files == "" || req.body.files.length === 0) {
            throw new ApiException("component.file_manager.no_file_selected")
        }
        const arrFileId = req.body.files.map((v) => getPublicId(v))
        return await handleCopyFile(arrFileId)
    },
    download: async (req: NextApiRequest) => {
        if (req.body.files == undefined || req.body.files == "" || req.body.files.length === 0) {
            throw new ApiException("component.file_manager.no_file_selected")
        }

        return await createDownloadUrl(req.body.files);

    },
    paste: async (req: NextApiRequest) => {

        let prefixes = []
        let public_ids = []

        req.body.copyFiles.map(v => {
            const basename = path.basename(v)
            if (v === path.join(req.body.destinationPath, basename)) {
                return
            }
            if (isFile(v)) {
                public_ids.push({
                    source: getPublicId(v),
                    destination: path.join(req.body.destinationPath, basename),
                });
            } else {
                prefixes.push({source: v, destination: path.join(req.body.destinationPath, basename)})
            }
        });

        let promises = [];

        if (req.body.copyOrCut === "cut") {
            prefixes.length > 0 && prefixes.map((v) => {
                promises.push(handleRename(v.source, v.destination))
            })
            public_ids.length > 0 && public_ids.map((v) => {
                promises.push(renameFile(v.source, v.destination))
            })
        } else {
            prefixes.length > 0 && prefixes.map((v) => {
                promises.push(handleCopyFolder(v.source, v.destination))
            })
            public_ids.length > 0 && promises.push(handleCopyFile(public_ids.map(v => v.source), req.body.destinationPath))
        }
        return await Promise.all(promises);
    },
    delete: async (req: NextApiRequest) => {

        let prefixes = []
        let public_ids = []

        req.body.files.map(v => {
            if (isFile(v)) {
                public_ids.push(getPublicId(v));
            } else {
                prefixes.push(v);
            }
        });

        let promises = [];

        prefixes.length > 0 && prefixes.map((v) => {
            promises.push(handleDeleteByPrefix(v))
        })

        public_ids.length > 0 && promises.push(handleDeleteFile(public_ids))

        await Promise.all(promises);
    },
    deleteGallery: async (fileId: string) => {
        await handleDeleteFile(getPublicId(fileId))
    },
    checkStatus: async () => {
        const result = await checkConnection()
        return {resourceFolder: result.status === "ok"}
    }
}

export default cloudinaryConnector