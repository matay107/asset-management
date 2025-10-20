import path from "path";
import filesize from "filesize";
import {FileProp} from "@@types/BaseCMSTypes";

export const fileHelper = {
    basename,
    getExt,
    base64ToBlob,
    isSupportFileApi,
    genTempFile
}

function basename(path) {
    return path.split('/').reverse()[0];
}

function getExt(filePath) {
    return path.extname(basename(filePath)).substring(1);
}

function base64ToBlob(data) {
    const rImageType = /data:(image\/.+);base64,/;
    let mimeString = '';
    let raw, uInt8Array, i;

    raw = data.replace(rImageType, (header, imageType) => {
        mimeString = imageType;

        return '';
    });

    raw = atob(raw);
    const rawLength = raw.length;
    uInt8Array = new Uint8Array(rawLength); // eslint-disable-line

    for (i = 0; i < rawLength; i += 1) {
        uInt8Array[i] = raw.charCodeAt(i);
    }

    return new Blob([uInt8Array], {type: mimeString});
}

function isSupportFileApi() {
    return !!(window.File && window.FileList && window.FileReader);
}


function genTempFile(file): FileProp {
    return {
        preview: URL.createObjectURL(file),
        ext: fileHelper.getExt(file.name),
        size: filesize(file.size),
        url: file.name,
        name: file.name,
        type: "file"
    }
}