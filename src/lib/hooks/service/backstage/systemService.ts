import {useGetAPI, useMutateAPI} from "@@hooks/useCallAPI";
import {linkHelper} from "@@helper/client/linkHelper";
import {useQueryClient} from "react-query";
import {useEffect, useState} from "react";
import getConfig from "next/config";
import {overAllCheckResponseProp, WebContent} from "@@types/BaseCMSTypes";

const {publicRuntimeConfig} = getConfig()
const apiUrl = "/api/v1/system"
const unpublishLink = `${apiUrl}/unpublish`

export function useOverAllCheck() {

    let result: overAllCheckResponseProp = {
        checking: {
            nodeVersion: false,
            apiConnection: false,
            dbStaging: false
        }
    }

    if (publicRuntimeConfig.HAS_PUBLISH) {
        result = {...result, checking: {...result.checking, dbLive: false}}
    }

    if (publicRuntimeConfig.RESOURCE_PROVIDER !== "none") {
        result = {...result, checking: {...result.checking, resourceFolder: false}}
    }

    if (publicRuntimeConfig.RESOURCE_PROVIDER === "server") {
        result = {...result, checking: {...result.checking, tempFolder: false}}
    }

    return useGetAPI<overAllCheckResponseProp>({
        url: `${apiUrl}/over_all_check`,
        showStatus: false,
        showLoading: false,
        queryOption: {
            initialData: {
                status: "info",
                result
            }
        }
    });
}

export function useCheckDomainExpire() {
    return useGetAPI<string>({
        url: `${apiUrl}/check_domain_expire`,
        showStatus: false,
        showLoading: false
    });
}

export function useGetUnPublish() {
    return useGetAPI<any>({
        url: unpublishLink,
        showStatus: false,
        showLoading: false,
        queryOption: {
            enabled: publicRuntimeConfig.HAS_PUBLISH,
        }
    });
}

export function useRefetchUnPublish(refreshUnPublish) {
    const queryClient = useQueryClient();
    const [state, setState] = useState(false);
    useEffect(() => {

        if (queryClient.getQueryData(unpublishLink) && refreshUnPublish) {
            (async () => {
                await queryClient.fetchQuery(unpublishLink);
            })()
        }
    }, [state])

    function refetch() {
        setState(!state)
    }

    return {refetch}
}

export function usePreview(webContent: Partial<WebContent>) {

    return useMutateAPI({
        url: `${apiUrl}/preview`,
        method: "GET",
        showStatus: false,
        showLoading: false,
        mutationOption: {
            onSuccess: () => {
                const link = linkHelper.findUrl(webContent, false);
                window.open(link)
            }
        }
    })
}

export function useRemovePreview() {
    return useMutateAPI({
        url: `${apiUrl}/preview`,
        method: "DELETE",
        showStatus: false,
        showLoading: false,
        mutationOption: {
            onSuccess: () => {
                location.reload();
            }
        }
    })
}
