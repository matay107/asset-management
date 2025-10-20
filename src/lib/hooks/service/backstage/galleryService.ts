import {Prisma} from "@prisma/client";
import qs from "qs";
import {UploadProp, useGetAPI, useMutateAPI, useUploadApi} from "@@hooks/useCallAPI";
import {FileProp, Gallery} from "@@types/BaseCMSTypes";


const apiUrl = "/api/v1/gallery"

export function useUploadGallery(prop: Partial<UploadProp<FileProp[]>>) {
    return useUploadApi({
        url: `${apiUrl}/upload`,
        ...prop
    })
}

export function useGetAllGallery(param?: Prisma.GalleryFindManyArgs) {
    return useGetAPI<any>({
        url: `${apiUrl}${param ? `?${qs.stringify(param)}` : ""}`,
        showStatus: false,
    });
}

export function usePublishGallery() {
    return useMutateAPI<number[]>({
        url: apiUrl,
        method: "PATCH",
    })
}


export function useBulkSaveGallery() {
    return useMutateAPI<Partial<Gallery>[]>({
        url: apiUrl,
        method: "PUT",
    })
}

export function useSaveGallery(id: number) {
    return useMutateAPI<Partial<Gallery>>({
        url: `${apiUrl}${id ? `/${id}` : ""}`,
        method: id ? "PUT" : "POST",
    })
}


export function useDeleteGallery() {
    return useMutateAPI<number[]>({
        url: apiUrl,
        method: "DELETE",
    })
}


