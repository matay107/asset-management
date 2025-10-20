import {BACKSTAGE_ROUTE, ROLE} from "@@enum/ProjectEnum";
import {flatten, unflatten} from "flat";

const filterSubMenu = (currentRole, currentMenu) => {
    return Object.keys(currentRole)
        .filter(k => !["publish", "edit", 'delete'].includes(k))
        .reduce((obj, k) => {
            return {
                ...obj,
                [k]: {
                    ...currentMenu[k],
                    sub: filterSubMenu(currentRole[k], currentMenu[k].sub)
                }
            }
        }, {});
}
export const filterMenu = (group: string, role: string | string[]) => {
    if (group === "profile" || role === ROLE.SUPER_ADMIN) {
        return Object.keys(BACKSTAGE_ROUTE).reduce((obj, k) => {
            if (BACKSTAGE_ROUTE[k].group === group) {
                return {...obj, [k]: BACKSTAGE_ROUTE[k]}
            }
            return obj;
        }, {});
    }
 
    if (Array.isArray(role)) {
        const objRole = unflatten(role.reduce((obj, v) => ({...obj, [v]: true}), {}));
        return {
            dashboard: BACKSTAGE_ROUTE.dashboard,
            ...(Object.keys(objRole).reduce((obj, k) => {
                if (BACKSTAGE_ROUTE[k].group === group) {
                    return {
                        ...obj,
                        [k]: {...BACKSTAGE_ROUTE[k], sub: filterSubMenu(objRole[k], BACKSTAGE_ROUTE[k].sub)}
                    }
                }
                return obj;
            }, {}))
        }
    }
};


export const calBadgeNumber = (item) => {

    if (!item) {
        return null
    }

    if (typeof item === 'number') {
        return item;
    }
    return Object.values(flatten(item)).reduce((v, sum) => Number(sum) + Number(v), 0)
}
