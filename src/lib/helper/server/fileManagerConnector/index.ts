import localServerConnector from "@@helper/server/fileManagerConnector/localServerConnector";
import cloudinaryConnector from "@@helper/server/fileManagerConnector/cloudinaryConnector";
import {FileProp} from "@@types/BaseCMSTypes";
import getConfig from "next/config";
import {NextApiRequest} from "next";

const {publicRuntimeConfig} = getConfig()

export type UploadResultProp = Promise<{ result: FileProp[], fields: any }>

export type fileManagerConnectorProp = {
    get: (basPath: string) => Promise<FileProp[]>,
    upload: (req: NextApiRequest) => UploadResultProp,
    createFolder: (req: NextApiRequest) => Promise<FileProp>,
    createFile: (req: NextApiRequest) => Promise<FileProp>,
    rename: (req: NextApiRequest) => Promise<FileProp>,
    minify: (req: NextApiRequest) => Promise<FileProp[]>,
    download: (req: NextApiRequest) => Promise<string>,
    paste: (req: NextApiRequest) => Promise<FileProp[]>,
    delete: (req: NextApiRequest) => Promise<void>,
    deleteGallery: (fileId: string) => Promise<void>,
    checkStatus: () => Promise<{
        resourceFolder?: boolean,
        tempFolder?: boolean
    }>,
}

export const sharpConfig = {
    jpeg: {progressive: true, quality: 60, mozjpeg: true},
    webp: {progressive: true, quality: 60, lossless: true},
    png: {progressive: true, quality: 80, compressionLevel: 9},
}

const providerList = {
    "server": localServerConnector,
    "cloudinary": cloudinaryConnector
}

const provider = publicRuntimeConfig.RESOURCE_PROVIDER

const fileManagerConnector: fileManagerConnectorProp = providerList?.[provider] || localServerConnector;

// const fileManagerConnector: fileManagerConnectorProp = localServerConnector;
// const fileManagerConnector: fileManagerConnectorProp = cloudinaryConnector;

export default fileManagerConnector
