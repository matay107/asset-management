import {useGetAPI, useMutateAPI} from "@@hooks/useCallAPI";
import {Translate} from "@@types/BaseCMSTypes";

const apiUrl = "/api/v1/translate"

export function useSyncTranslation() {
    return useMutateAPI({
        url: apiUrl,
        method: "POST",
        refreshUnPublish: true
    })
}

export function useSaveTranslation() {
    return useMutateAPI<Translate[]>({
        url: apiUrl,
        method: "PUT",
        refreshUnPublish: true,
    })
}

export function useGetTranslation() {
    return useGetAPI<Translate[]>({
        url: apiUrl,
        showStatus: false,
    });
}

export function usePublishTranslation() {
    return useMutateAPI<string[]>({
        url: apiUrl,
        method: "PATCH",
        refreshUnPublish: true,
    })
}