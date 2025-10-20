import { default as React } from "react";
import { flatten, unflatten } from "flat";
import _ from "lodash";
import { List } from "@mui/material";
import { useAdminUserContext } from "@@hooks/context/AdminUserContext";
import { useGetUnPublish } from "@@hooks/service/backstage/systemService";
import SidebarListItem from "@@components/backend/common/SideBarLink/view/SidebarListItem";
import { filterMenu } from "@@components/backend/common/SideBarLink/helper";


export default function SidebarLink({ group }: { group: string }) {

    const { adminData } = useAdminUserContext()
    const query = useGetUnPublish();
    const menuList = filterMenu(group, adminData.role as any)

    return <List component="div" disablePadding>
        {!_.isEmpty(menuList) && Object.keys(menuList).map((k) => (
            <SidebarListItem key={k} id={k} currentList={menuList[k]} unPublishData={query?.data?.result} />
        ))}
    </List>

};