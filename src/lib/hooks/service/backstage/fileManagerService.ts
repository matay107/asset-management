import {UploadProp, useGetAPI, useMutateAPI, useUploadApi} from "@@hooks/useCallAPI";
import {FileProp} from "@@types/BaseCMSTypes";

const apiUrl = "/api/v1/file_manager"


export function useGetFileManager(path) {
    return useGetAPI<FileProp[]>({
        url: `${apiUrl}?path=${path}`,
        showStatus: false
    });
}

export function useActionFileManager() {
    return useMutateAPI({
        url: apiUrl,
        method: "POST"
    })
}

export function useDeleteFileManager() {
    return useMutateAPI({
        url: apiUrl,
        method: "DELETE"
    })
}

export function useUploadFileManager(prop: Partial<UploadProp<FileProp[]>>) {
    return useUploadApi({
        url: `${apiUrl}/upload`,
        ...prop
    })
}