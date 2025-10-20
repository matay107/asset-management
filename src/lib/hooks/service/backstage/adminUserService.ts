import {UserLoginRequestProp} from "@/pages/api/v1/admin_user/login";
import {useGetAPI, useMutateAPI} from "@@hooks/useCallAPI";
import {useQueryClient} from "react-query";
import {AdminUser, ApiResponseProp} from "@@types/BaseCMSTypes";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import {useRouter} from "next/router";
import cryptHelper from "@@helper/client/cryptHelper";
import _ from "lodash";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";
import moment from "moment";

const apiUrl = "/api/v1/admin_user";

export function encryptPassword(data) {
    return Object.entries(data).reduce(
        (obj, [k, v]) => ({
            ...obj,
            [k]: k.indexOf("password") !== -1 && !_.isEmpty(v) ? cryptHelper.encryptData(v) : v,
        }), {}
    );
}

export function useSaveUser(id: number) {
    const queryClient = useQueryClient();
    const {adminData, changeAdminData} = useAdminUserContext();
    return useMutateAPI<Partial<AdminUser>>({
        url: `${apiUrl}${id ? `/${id}` : ""}`,
        method: id ? "PUT" : "POST",
        mutationOption: {
            onSuccess: (data) => {
                if (adminData.id === data.result.id) {
                    changeAdminData(data.result);
                }
                if (queryClient.getQueryData(apiUrl)) {
                    queryClient.setQueryData(
                        apiUrl,
                        (prev: ApiResponseProp<Partial<AdminUser>[]>) => ({
                            ...prev,
                            result: [
                                ...prev.result.filter((v) => v.id !== data.result.id),
                                data.result,
                            ],
                        }));
                }
            },
        },
    });
}

export function useGetAllUser() {
    return useGetAPI<AdminUser[]>({
        url: apiUrl,
        showStatus: false,
    });
}

export function useDeleteUser(id: number) {
    return useMutateAPI<Partial<AdminUser>>({
        url: `${apiUrl}${id ? `/${id}` : ""}`,
        method: "DELETE",
    });
}

export function useLogin() {
    const router = useRouter();
    const {changeAdminData} = useAdminUserContext();
    return useMutateAPI<Partial<AdminUser> & UserLoginRequestProp>({
        url: `${apiUrl}/login`,
        showStatus: false,
        sendBearerToken: false,
        mutationOption: {
            onSuccess: async (data) => {
                changeAdminData({...data.result});
                let link = BACKSTAGE_ROUTE.dashboard.url;

                if (_.isEmpty(data.result.passwordExpire)) {
                    await router.push(link);
                    return;
                }

                const passwordExpire = moment(data.result.passwordExpire);
                const timeLeft = passwordExpire.diff(moment(), "days");

                if (timeLeft < 0) {
                    link = BACKSTAGE_ROUTE.resetPassword.url;
                }
                await router.push(link);
            },
        },
    });
}

export function useForgotPassword() {
    return useMutateAPI<Partial<AdminUser>>({
        url: `${apiUrl}/forgot_password`,
        method: "POST",
        showStatus: false,
    });
}

export function useGetByToken(token) {
    return useGetAPI<AdminUser>({
        url: `${apiUrl}/get_by_token/${token}`,
        showLoading: false,
        showStatus: false,
        queryOption: {
            enabled: !_.isEmpty(token),
        },
    });
}

export function useChangePassword() {
    const {changeAdminData} = useAdminUserContext();

    return useMutateAPI<Partial<AdminUser>>({
        url: `${apiUrl}/change_password`,
        method: "PUT",
        mutationOption: {
            onSuccess: (data) => {
                changeAdminData(data.result);
            },
        },
    });
}
