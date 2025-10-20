import {Prisma} from "@prisma/client";
import qs from "qs";
import {useGetAPI, useMutateAPI} from "@@hooks/useCallAPI";
import {WebContent} from "@@types/BaseCMSTypes";

const apiUrl = "/api/v1/product/cat"

export function useGetAllProductCat(param?: Prisma.WebContentFindManyArgs) {
    return useGetAPI<any>({
        url: `${apiUrl}${param ? `?${qs.stringify(param)}` : ""}`,
        showStatus: false,
    });
}



export function useBulkSaveWebContent() {
    return useMutateAPI<Partial<WebContent>[]>({
        url: apiUrl,
        method: "PUT",
        refreshUnPublish: true
    })
}

export function useSaveWebContent(id: number) {
    return useMutateAPI<Partial<WebContent>>({
        url: `${apiUrl}${id ? `/${id}` : ""}`,
        method: id ? "PUT" : "POST",
        refreshUnPublish: true
    })
}

export function usePublishWebContent() {
    return useMutateAPI<number[]>({
        url: apiUrl,
        method: "PATCH",
        refreshUnPublish: true
    })
}

export function useDeleteWebContent() {
    return useMutateAPI<number[]>({
        url: apiUrl,
        method: "DELETE",
        refreshUnPublish: true
    })
}