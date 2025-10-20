import {useMutateAPI} from "@@hooks/useCallAPI";

const apiUrl = "/api/v1/testing"

export function useTestingEmail() {
    return useMutateAPI({
        url: `${apiUrl}/email`,
        method: "POST",
    })
}
