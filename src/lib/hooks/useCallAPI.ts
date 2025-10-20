import {useMutation, useQuery} from "react-query";
import cryptHelper from "@@helper/client/cryptHelper";
import {useEffect} from "react";
import {ApiResponseProp, MethodProp} from "@@types/BaseCMSTypes";
import {UseMutationOptions, UseQueryOptions,} from "react-query/types/react/types";
import {useRefetchUnPublish} from "@@hooks/service/backstage/systemService";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import {useGoogleReCaptcha} from "react-google-recaptcha-v3";
import {useFrontContext} from "@@hooks/context/FrontContext";
import getConfig from "next/config";

type FrontMutateProp<T> = {
	url: string;
	method?: MethodProp;
	sendCaptchaToken?: boolean;
	mutationOption?: UseMutationOptions<ApiResponseProp<T>, unknown, T>;
};

type MutateProp<T> = {
	url: string;
	method?: MethodProp;
	showStatus?: boolean;
	showLoading?: boolean;
	sendCaptchaToken?: boolean;
	refreshUnPublish?: boolean;
	sendBearerToken?: boolean;
	mutationOption?: UseMutationOptions<ApiResponseProp<T>, unknown, T>;
};
type QueryProp<T> = {
	url: string;
	showStatus?: boolean;
	showLoading?: boolean;
	queryOption?: UseQueryOptions<ApiResponseProp<T>>;
};

type callApiProp = {
	url: string;
	adminAccessToken?: string;
	recaptchaToken?: string;
	method?: MethodProp;
	formData?: any;
};

type APIErrorType = {
	message: string;
};

const { publicRuntimeConfig } = getConfig();

async function callApi({
	url,
	adminAccessToken,
	recaptchaToken,
	formData,
	method = "GET",
}: callApiProp) {
	let headers: HeadersInit = {
		Accept: "application/json",
		"Content-Type": "application/json",
		"X-Source": cryptHelper.encryptData(navigator.userAgent),
	};

	if (adminAccessToken) {
		headers = { ...headers, Authorization: "Bearer " + adminAccessToken };
	}

	if (recaptchaToken) {
		headers = { ...headers, "X-Recaptcha-Token": recaptchaToken };
	}

	let req: RequestInit = { method, headers };

	if (formData) {
		req = { ...req, body: JSON.stringify(formData) };
	}

	const response = await window.fetch(url, req);
	const data = await response.json();
	if (!response.ok) {
		throw new Error(data.message[0]);
	}

	return data;
}

export function useGetAPI<T>({
	url,
	showStatus = true,
	showLoading = true,
	queryOption = {},
}: QueryProp<T>) {
	const { changeLoadingStatus, addAlert } = useBackStageContext();
	const { adminData } = useAdminUserContext();

	const query = useQuery<ApiResponseProp<T>>(
		url,
		() => {
			return callApi({ url, adminAccessToken: adminData.accessToken });
		},
		queryOption
	);

	useEffect(() => {
		if (showLoading) {
			changeLoadingStatus(query.isFetching);
		}
	}, [query.isFetching]);

	useEffect(() => {
		if (showStatus && query.data?.message) {
			query.data.message.map((v) => {
				addAlert({ severity: query.data.status, text: v });
			});
		}
	}, [query.data?.message]);

	return query;
}

export function useFrontMutateAPI<T>({
	url,
	method = "POST",
	sendCaptchaToken = false,
	mutationOption = {},
}: FrontMutateProp<T>) {
	const { executeRecaptcha } = useGoogleReCaptcha();
	const { recaptchaEnable } = useFrontContext();

	return useMutation<ApiResponseProp<T>, APIErrorType, T, unknown>(
		async (formData) => {
			let data: callApiProp = { url, method };

			if (method !== "GET") {
				if (sendCaptchaToken && recaptchaEnable) {
					const recaptchaToken = await executeRecaptcha(url);
					data = { ...data, recaptchaToken };
				}
				data = { ...data, formData };
			}
			return await callApi(data);
		},
		{
			retry: 0,
			...mutationOption,
		}
	);
}

function useShowStatus({ showLoading, showStatus, mutate }) {
	const { changeLoadingStatus, addAlert } = useBackStageContext();
	useEffect(() => {
		if (showLoading) {
			changeLoadingStatus(mutate.isLoading);
		}
	}, [showLoading, mutate.isLoading]);

	useEffect(() => {
		if (showStatus && mutate.data?.message) {
			mutate.data.message.map((v) => {
				addAlert({ severity: mutate.data.status, text: v });
			});
		}

		if (showStatus && mutate.error?.message) {
			addAlert({ severity: "error", text: mutate.error?.message });
		}
	}, [showStatus, mutate.data?.message, mutate.error]);
}

export function useMutateAPI<T>({
	url,
	method = "POST",
	showStatus = true,
	showLoading = true,
	sendCaptchaToken = false,
	refreshUnPublish = false,
	sendBearerToken = true,
	mutationOption = {},
}: MutateProp<T>) {
	const { adminData } = useAdminUserContext();
	const { executeRecaptcha } = useGoogleReCaptcha();
	const { refetch } = useRefetchUnPublish(refreshUnPublish);
	const mutate = useMutation<ApiResponseProp<T>, APIErrorType, T, unknown>(
		async (formData) => {
			let data: callApiProp = { url, method };

			if (sendBearerToken && adminData.accessToken) {
				data = { ...data, adminAccessToken: adminData.accessToken };
			}

			if (method !== "GET") {
				if (sendCaptchaToken) {
					const recaptchaToken = await executeRecaptcha(url);
					formData = { ...formData, recaptchaToken };
				}
				data = { ...data, formData };
			}
			return await callApi(data);
		},
		{
			retry: 0,
			...mutationOption,
		}
	);

	useShowStatus({ showLoading, showStatus, mutate });

	useEffect(() => {
		if (
			publicRuntimeConfig.HAS_PUBLISH &&
			refreshUnPublish &&
			mutate.isSuccess
		) {
			refetch();
		}
	}, [refreshUnPublish, mutate.isSuccess]);

	return mutate;
}

export type UploadProp<T> = {
	url: string;
	onProgressChange?: (percentage) => void;
	showStatus?: boolean;
	showLoading?: boolean;
	mutationOption?: UseMutationOptions<ApiResponseProp<T>, unknown, T>;
};

export function useUploadApi<T>({
	url,
	onProgressChange,
	showStatus = true,
	showLoading = true,
	mutationOption = {},
}: UploadProp<T>) {
	const { adminData } = useAdminUserContext();
	const mutate = useMutation<ApiResponseProp<T>, APIErrorType, any, unknown>(
		async ({ acceptedFiles, extraData }: any) => {
			return new Promise((resolve, reject) => {
				const formData = new FormData();
				for (const file of acceptedFiles) formData.append("file", file);
				Object.keys(extraData).map((k) =>
					formData.append(k, extraData[k])
				);
				const xhr = new XMLHttpRequest();
				xhr.upload.onprogress = (event) => {
					const percentage = (event.loaded / event.total) * 100;
					if (onProgressChange) {
						onProgressChange(percentage);
					}
				};
				xhr.onreadystatechange = () => {
					if (xhr.readyState !== 4) return;

					const response = JSON.parse(xhr.response);
					if (response.status === "success") {
						resolve(response);
					} else {
						reject(response);
					}
				};
				xhr.open("POST", url, true);
				xhr.setRequestHeader(
					"Authorization",
					"Bearer " + adminData.accessToken
				);
				xhr.setRequestHeader(
					"X-Source",
					cryptHelper.encryptData(navigator.userAgent)
				);
				xhr.send(formData);
			});
		},
		{
			retry: 0,
			...mutationOption,
		}
	);
	useShowStatus({ showLoading, showStatus, mutate });

	return mutate;
}
