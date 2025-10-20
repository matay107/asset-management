import {useRouter} from "next/router";
import {useEffect, useState} from "react";
import {BACKSTAGE_ROUTE, ROLE} from "@@enum/ProjectEnum";
import {AdminUser, PermissionProp} from "@@types/BaseCMSTypes";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";


const checkPagePermission = (page: string, adminData: Partial<AdminUser>): PermissionProp => {

    if (typeof adminData.role === "string" && adminData.role === ROLE.SUPER_ADMIN) {
        return {
            edit: true,
            delete: true,
            publish: true
        }
    }

    if (Array.isArray(adminData.role)) {

        const role = adminData.role as string[];

        return role.filter(v => v.startsWith(page)).reduce((obj, v) => {
            if (v.endsWith("edit")) {
                return {...obj, edit: true}
            } else if (v.endsWith("delete")) {
                return {...obj, delete: true}
            } else if (v.endsWith("publish")) {
                return {...obj, publish: true}
            }
            return obj
        }, {edit: false, delete: false, publish: false});
    }
}

export default function useBackstagePermission(page: string = ''): [PermissionProp] {
    const router = useRouter();
    const {adminData} = useAdminUserContext()
    const [perm, setPerm] = useState({delete: false, edit: false, publish: false})

    useEffect(() => {
        (async () => {
            if (!adminData?.id) {
                return await router.push(BACKSTAGE_ROUTE.login.url);
            }
            if (page !== '') {
                const tempPerm = checkPagePermission(page, adminData);
                if (Object.keys(tempPerm).every(k => tempPerm[k] === false)) {
                    return await router.push(BACKSTAGE_ROUTE.dashboard.url);
                }
                setPerm(tempPerm);
            }
        })()
    }, [page, adminData]);


    return [perm]

}