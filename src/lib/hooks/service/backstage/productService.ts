import {Prisma} from "@prisma/client";
import qs from "qs";
import {useGetAPI, useMutateAPI} from "@@hooks/useCallAPI";
import {WebContent} from "@@types/BaseCMSTypes";

const apiUrl = "/api/v1/product"

export interface ApiResponse {
    success: boolean;
    message: string[];
    data: any;
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export function useGetAllProduct(param?: any) {
    return useGetAPI<any>({
        url: `${apiUrl}${param ? `?${qs.stringify(param)}` : ""}`,
        showStatus: false,
    });
}



export function useBulkSaveProduct() {
    return useMutateAPI<Partial<any>[]>({
        url: apiUrl,
        method: "PUT",
        refreshUnPublish: true
    })
}

export function useSaveProduct(id: number) {
    return useMutateAPI<Partial<any>>({
        url: `${apiUrl}${id ? `/${id}` : ""}`,
        method: id ? "PUT" : "POST",
        refreshUnPublish: true
    })
}

export function usePublishProduct() {
    return useMutateAPI<number[]>({
        url: apiUrl,
        method: "PATCH",
        refreshUnPublish: true
    })
}

export function useDeleteProduct() {
    return useMutateAPI<number[]>({
        url: apiUrl,
        method: "DELETE",
        refreshUnPublish: true
    })
}