import fs from "fs";
import {uploadHelper} from "@@helper/server/uploadHelper";
import path from "path";
import getConfig from "next/config";
import {fileManagerConnectorProp} from "@@helper/server/fileManagerConnector";
import _ from "lodash";
import {FileProp} from "@@types/BaseCMSTypes";
import {NextApiRequest} from "next";
import {ApiException} from "@@exception/ApiException";
import JSZip from "jszip";
import {fileHelper} from "@@helper/client/fileHelper";

const {serverRuntimeConfig, publicRuntimeConfig} = getConfig()

const fullBasePath = path.join(serverRuntimeConfig.PROJECT_ROOT, serverRuntimeConfig.RESOURCE_PREFIX);

const addFilesFromDirectoryToZip = (directoryPath = "", zip, basePath) => {

    const directoryContents = fs.readdirSync(directoryPath, {
        withFileTypes: true,
    });

    directoryContents.forEach(({name}) => {
        const currentPath = `${directoryPath}/${name}`;

        if (fs.statSync(currentPath).isFile()) {
            zip.file(currentPath.replace(basePath, ""), fs.readFileSync(currentPath));
        }

        if (fs.statSync(currentPath).isDirectory()) {
            addFilesFromDirectoryToZip(currentPath, zip, basePath);
        }
    });
};

const copyRecursiveSync = (src, dest, copyOrCut) => {
    const srcFullPath = path.join(fullBasePath, src);
    let destFullPath = path.join(fullBasePath, dest);

    const exists = fs.existsSync(srcFullPath);
    const stats = exists && fs.statSync(srcFullPath);
    const isDirectory = exists && stats.isDirectory();

    if (srcFullPath === destFullPath && copyOrCut === "cut") {
        return;
    }

    if (isDirectory) {

        if (fs.existsSync(destFullPath) && copyOrCut === "copy") {
            destFullPath = `${destFullPath}_copy`;
            dest = `${dest}_copy`
        }

        fs.mkdirSync(destFullPath);
        fs.readdirSync(srcFullPath).forEach(function (childItemName) {
            copyRecursiveSync(path.join(src, childItemName),
                path.join(dest, childItemName),
                copyOrCut);
        });
        if (copyOrCut === "cut") {
            fs.rmdirSync(srcFullPath);
        }
    } else {
        if (fs.existsSync(destFullPath) && copyOrCut === "copy") {
            const oldName = fileHelper.basename(destFullPath);
            const ext = fileHelper.getExt(oldName);
            const newName = oldName.replace(`.${ext}`, `_copy.${ext}`)
            destFullPath = destFullPath.replace(oldName, newName);
        }

        fs.copyFileSync(srcFullPath, destFullPath);
        if (copyOrCut === "cut") {
            fs.unlinkSync(srcFullPath);
        }
    }
};

const localServerConnector: fileManagerConnectorProp = {
    get: async (basePath) => {
        basePath = path.join(fullBasePath, basePath);
        const filenames = fs.readdirSync(basePath);
        const fileList = filenames.map(name => uploadHelper.getFileStat(path.join(basePath, name)));

        return _.orderBy(fileList, ["type", "name"], ["desc", "asc"]) as FileProp[]
    },
    upload: async (req: NextApiRequest) => await uploadHelper.upload(req),
    createFolder: async (req: NextApiRequest) => {
        const dir = path.join(fullBasePath, req.body.dir);
        if (fs.existsSync(dir)) {
            throw new ApiException("component.file_manager.duplicate_folder")
        }
        fs.mkdirSync(dir);
        return uploadHelper.getFileStat(dir)
    },
    createFile: async (req: NextApiRequest) => {
        const file = path.join(fullBasePath, req.body.destination);
        let buff = new Buffer(req.body.file.replace(/^data:image\/\w+;base64,/, ""), 'base64');
        fs.writeFileSync(file, buff);
        return uploadHelper.compress(req.body.destination)
    },
    rename: async (req: NextApiRequest) => {
        const oldPath = path.join(fullBasePath, req.body.oldName);
        const newPath = path.join(fullBasePath, req.body.newName);
        if (!fs.existsSync(oldPath)) {
            throw new ApiException("component.file_manager.file_not_exist")
        }
        fs.renameSync(oldPath, newPath);
        return uploadHelper.getFileStat(newPath)
    },
    minify: async (req: NextApiRequest) => {
        if (req.body.files == undefined || req.body.files == "" || req.body.files.length === 0) {
            throw new ApiException("component.file_manager.no_file_selected")
        }

        const promises = req.body.files.map(async (v) => {
            return await uploadHelper.compress(v);
        })

        return await Promise.all(promises);
    },
    download: async (req: NextApiRequest) => {
        if (req.body.files == undefined || req.body.files == "" || req.body.files.length === 0) {
            throw new ApiException("component.file_manager.no_file_selected")
        }

        const zip = new JSZip();

        const str = path.join(fullBasePath, req.body.files[0])
        const basePath = str.substring(0, str.lastIndexOf("/"));

        req.body.files.map(v => {
            const currentPath = path.join(fullBasePath, v);
            const stat = fs.statSync(currentPath);
            if (stat.isFile()) {
                zip.file(fileHelper.basename(currentPath), fs.readFileSync(currentPath));
            } else {
                addFilesFromDirectoryToZip(currentPath, zip, basePath);
            }
        })

        return await zip.generateAsync({type: "base64"});
    },
    paste: async (req: NextApiRequest) => {
        const promises = req.body.copyFiles.map(v =>
            copyRecursiveSync(v, path.join(req.body.destinationPath, fileHelper.basename(v)), req.body.copyOrCut)
        );
        return await Promise.all(promises);
    },
    delete: async (req: NextApiRequest) => {
        req.body.files.map(v => {
            const fullPath = path.join(fullBasePath, v);
            const exists = fs.existsSync(fullPath);
            const stats = exists && fs.statSync(fullPath);
            const isDirectory = exists && stats.isDirectory();
            if (isDirectory) {
                fs.rmdirSync(fullPath, {recursive: true});
            } else {
                fs.unlinkSync(fullPath);
            }
        });
    },
    deleteGallery: async (fileId: string) => {
        const fullPath = path.join(fullBasePath, fileId);
        fs.unlinkSync(fullPath);
    },
    checkStatus: async () => {
        try {

            const assetDir = path.join(fullBasePath, publicRuntimeConfig.ASSET_PATH);
            if (!fs.existsSync(assetDir)) {
                fs.mkdirSync(assetDir, {recursive: true});
            }

            const tempDir = path.join(fullBasePath, serverRuntimeConfig.TEMP_PATH);
            if (!fs.existsSync(tempDir)) {
                fs.mkdirSync(tempDir, {recursive: true});
            }
            return {resourceFolder: true, tempFolder: true}
        } catch (e) {
            return {resourceFolder: false, tempFolder: false}
        }

    }
}

export default localServerConnector