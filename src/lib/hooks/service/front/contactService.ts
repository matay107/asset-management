import {useFrontMutateAPI} from "@@hooks/useCallAPI";

const apiUrl = "/api/v1/contact"

export function useSaveContact() {
    return useFrontMutateAPI({
        url: apiUrl,
        sendCaptchaToken: true
    })
}
