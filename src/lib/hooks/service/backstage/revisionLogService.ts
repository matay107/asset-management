import {useGetAPI} from "@@hooks/useCallAPI";

const apiUrl = "/api/v1/revision_log"

export function useGetRevision(model: string = null, refId: any = null) {
    return useGetAPI<any>({
        url: `${apiUrl}?model=${model}&refId=${refId}`,
        showStatus: false,
        queryOption: {
            enabled: !!model && !!refId
        }
    });
}