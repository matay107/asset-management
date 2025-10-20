import useTranslation from "next-translate/useTranslation";
import ConditionalWrapper from "@@components/backend/common/ConditionalWrapper";
import { Badge, Icon } from "@mui/material";
import ProjectAvatar from "@@components/backend/common/ProjectAvatar";
import { default as React } from "react";
import { calBadgeNumber } from "@@components/backend/common/SideBarLink/helper";

export default function IconOrAvatar({ currentList, unPublishData }) {
    const { t } = useTranslation("backstage");

    return (
        <ConditionalWrapper
            condition={unPublishData}
            wrapper={children => <Badge
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                badgeContent={calBadgeNumber(unPublishData) as React.ReactNode}
                color="warning">
                {children}
            </Badge>}>
            {currentList.icon
                ? <Icon style={{ maxWidth: 46 }} color="action">{currentList.icon}</Icon>
                : <ProjectAvatar style={{ maxWidth: 46 }} size="s">
                    {t(currentList.title).split(/\s/).reduce((response, word) => word.slice(0, 1), '')}
                </ProjectAvatar>}
        </ConditionalWrapper>
    );
};