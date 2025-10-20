import qs from "qs";

import {Prisma} from "@prisma/client";
import {useGetAPI, useMutateAPI} from "@@hooks/useCallAPI";
import {ExportToCsv} from "export-to-csv";
import {AdminLog} from "@@types/BaseCMSTypes";

const apiUrl = "/api/v1/admin_log"


export function useAddLog() {
    return useMutateAPI<Partial<AdminLog>>({
        url: apiUrl,
        showStatus: false,
        showLoading: false
    })
}

export function useGetAllAdminLog(param?: Prisma.AdminLogFindManyArgs) {
    return useGetAPI<any>({
        url: `${apiUrl}${param ? `?${qs.stringify(param)}` : ""}`,
        showStatus: false,
    });
}

export function useExportLog() {
    return useMutateAPI<Partial<AdminLog>[]>({
        url: `${apiUrl}/export`,
        showStatus: false,
        showLoading: true,
        method: "POST",
        mutationOption: {
            onSuccess: (data) => {
                const options = {
                    showLabels: true,
                    useKeysAsHeaders: true,
                };
                const csvExporter = new ExportToCsv(options);
                if (data.result) {
                    csvExporter.generateCsv(data.result)
                }
            }
        }
    })
}